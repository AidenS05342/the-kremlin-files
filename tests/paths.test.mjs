// Path simulation: every combination of story choices, interpreted from the real
// passages by tests/helpers/simulate.mjs. These are automated logic simulations,
// not browser playthroughs (see the helper for the player model).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSimulator } from './helpers/simulate.mjs';

const sim = createSimulator();
const { setup } = sim;
const atOrder = [];
const unresolved = [];
const atArchive = [];
const orderByLeaning = {};
const seenPassages = new Set();
const [first, v0] = sim.newGame();
const result = sim.explore(first, v0, {
  onVisit(name, v, shown) {
    if (name === 'A3_Order') atOrder.push({ v, shown });
    if (name === 'A2_Archive') atArchive.push({ v, shown });
    if (name === setup.ENDING_UNRESOLVED) unresolved.push(v);
    seenPassages.add(name);
    if (name === 'A3_Order') {
      // Which endings can each leaning still reach from Rudin's order?
      const k = setup.leaningKey(v);
      const got = (orderByLeaning[k] ||= new Set());
      for (const c of ['kept', 'disclosed', 'comply', 'surrender', 'gate']) {
        const w = structuredClone(v);
        if (setup.decideFinal(w, c)) got.add(setup.resolveEnding(w));
      }
    }
  },
});
const ends = result.endings;
const ending = (e) => setup.resolveEnding(e.v);

test('simulation covers the story and reaches endings', () => {
  assert.equal(first, 'Briefing', 'New game opens the briefing');
  assert.ok(result.states > 1000, `explored ${result.states} states`);
  assert.ok(ends.length > 100);
});

test('all four endings are reachable', () => {
  const reached = new Set(ends.map((e) => e.passage));
  assert.deepEqual([...reached].sort(), Object.values(setup.ENDINGS).sort());
});

test('no tested route gets stuck', () => {
  assert.deepEqual(result.stuck.map((s) => `${s.passage}: ${s.path.slice(-3).join(' / ')}`), []);
});

test('every ending is reached through the ending resolution at A3_Exit', () => {
  for (const e of ends) {
    assert.equal(e.path[e.path.length - 2].endsWith('→ A3_Exit') || e.path[e.path.length - 2] === 'A3_Exit', true,
      `${e.passage} reached without A3_Exit: ${e.path.slice(-3).join(' / ')}`);
    assert.equal(e.passage, setup.ENDINGS[ending(e)]);
  }
});

test('exposure is evaluated the same way on every route', () => {
  for (const e of ends) {
    const over = e.v.exposure >= setup.EXPOSURE_THRESHOLD;
    assert.equal(e.passage === 'Scapegoat_Questioning', over, `exposure ${e.v.exposure} → ${e.passage}`);
  }
});

test('the Scapegoat is reachable from every route, not only the Survivor route', () => {
  const routes = new Set(ends.filter((e) => e.passage === 'Scapegoat_Questioning').map((e) => e.v.flags.route));
  assert.deepEqual([...routes].sort(), ['loyalist', 'survivor', 'witness']);
});

test('each route can still end well: the threshold is not too low', () => {
  const ok = (route, passage) => ends.some((e) => e.v.flags.route === route && e.passage === passage);
  assert.ok(ok('survivor', 'Epilogue_Survivor'));
  assert.ok(ok('witness', 'Epilogue_Witness'));
  assert.ok(ok('loyalist', 'Epilogue_Loyalist'));
});

test('every end state has a final decision consistent with the documents', () => {
  for (const e of ends) {
    const d = e.v.flags.finalDecision;
    const p = setup.packet(e.v);
    assert.ok(['kept', 'disclosed', 'destroyed', 'surrendered'].includes(d), `finalDecision ${d}`);
    if (d === 'kept') assert.ok(setup.hasEvidence(e.v), 'kept, but holds nothing');
    if (d === 'disclosed') assert.ok(p.original === 'disclosed' || p.copy === 'disclosed');
    if (d === 'destroyed') assert.ok(p.original === 'destroyed' && p.copy !== 'concealed');
    if (d === 'surrendered') assert.ok(p.original === 'surrendered' || p.copy === 'surrendered', 'surrendered, but Rudin has nothing');
    assert.notEqual(p.original, 'tray', 'the packet never stays in the tray to the end');
  }
});

test('contact requirements are enforced on every path', () => {
  for (const e of ends) {
    if (e.v.flags.finalDecision === 'disclosed' || e.v.flags.route === 'witness') assert.ok(e.v.flags.markovaContact);
  }
  const noContact = atArchive.filter(({ v }) => !v.flags.markovaContact && !setup.belovaCanReconnect(v));
  assert.ok(noContact.length > 0);
  for (const { shown } of noContact) {
    assert.ok(!shown.choices.some((c) => /Markova|Belova/.test(c.label)), 'press link offered without a contact');
    assert.ok(shown.unavailable.some((u) => /press/.test(u.label)), 'no explanation for the missing press option');
  }
  // Belova as intermediary: she, not Markova, is the one Volkov can call.
  const viaBelova = atArchive.filter(({ v }) => setup.belovaCanReconnect(v));
  assert.ok(viaBelova.length > 0);
  for (const { v, shown } of viaBelova) {
    assert.ok(v.trust.belova >= 2 && v.flags.markovaRefused);
    assert.ok(shown.choices.some((c) => /Irina Belova/.test(c.label)) && !shown.choices.some((c) => /Phone Lena Markova/.test(c.label)));
  }
});

test('document ownership decides which final choices are offered', () => {
  const without = atOrder.filter(({ v }) => !setup.hasEvidence(v));
  const withIt = atOrder.filter(({ v }) => setup.hasEvidence(v));
  assert.ok(without.length > 0 && withIt.length > 0);
  for (const { shown } of without) {
    assert.ok(!shown.choices.some((c) => /briefcase|Markova/.test(c.label)), 'keep or disclose offered without the file');
    assert.ok(shown.unavailable.some((u) => /briefcase/.test(u.label)));
    assert.ok(shown.choices.some((c) => /shredder/.test(c.label)), 'compliance is always possible');
  }
  for (const { shown } of withIt) assert.ok(shown.choices.some((c) => /briefcase/.test(c.label)));
  for (const { shown } of atOrder) {
    for (const u of shown.unavailable) assert.ok(setup.choiceNotes[u.reason], `no text for ${u.reason}`);
  }
});

test('carbon copies are handled on every path', () => {
  const copied = ends.filter((e) => e.v.flags.a1Decision === 'copied');
  assert.ok(copied.length > 0);
  for (const e of copied) {
    const p = setup.packet(e.v);
    assert.notEqual(p.copy, 'none', 'the copy is never lost track of');
    if (!e.v.flags.packetReturned) assert.notEqual(p.original, 'concealed', 'a copier never ends up with the original unless Rudin gave it back');
    if (e.passage === 'Epilogue_Survivor' && !e.v.flags.packetReturned) {
      assert.equal(setup.packetHeld(e.v), 'copy');
      assert.equal(p.original, e.v.flags.hidCopy ? 'surrendered' : 'destroyed', 'shredded from box twelve, or still in Rudin\'s safe');
    }
  }
});

test('the Survivor storyline is playable from the title screen (scripted walkthrough)', () => {
  const steps = [
    'Report for duty', 'Go to work', 'Open the routing slip', 'return', 'Take the routing slip down',
    'ask gently', 'canteen', '(agree)', 'Answer the phone', '(admit it)', 'Monday', 'Staraya',
    '(comply quietly)', 'Read the draft telegram', 'return', 'Search the registry terminal', 'return',
    'Open Packet 7/С', 'return', 'Answer the phone', '(say nothing)', 'Answer the phone', '(refuse)',
    'Lock it in your desk drawer', 'Tuesday', 'Go to the archive', 'Keep the file as insurance',
    'Read the transcript', 'return', 'Dial', 'I have something', 'Wednesday', 'Friday',
    'Slip Packet 7/С into your briefcase', 'December',
  ];
  let [name, v] = sim.newGame();
  for (const step of steps) {
    const { choices } = sim.view(name, structuredClone(v));
    const live = structuredClone(v);
    sim.view(name, live);
    const c = choices.find((x) => x.label.includes(step));
    assert.ok(c, `at ${name}: no choice "${step}" among ${choices.map((x) => x.label).join(' | ')}`);
    [name, v] = sim.take(c, live);
  }
  assert.equal(name, 'Epilogue_Survivor');
  assert.equal(v.exposure, 1);
  assert.equal(setup.packetHeld(v), 'original');
});

test('every played path ends in a meaningful decision, never the invalid-state page', () => {
  assert.equal(unresolved.length, 0);
  for (const e of ends) assert.equal(setup.endingProblem(e.v), null, `${e.passage}: ${setup.endingProblem(e.v)}`);
  const loyal = ends.filter((e) => e.passage === 'Epilogue_Loyalist');
  assert.ok(loyal.every((e) => ['destroyed', 'surrendered'].includes(e.v.flags.finalDecision)));
});

test('the Survivor can be reached by keeping the packet without Sergei', () => {
  assert.ok(ends.some((e) => e.passage === 'Epilogue_Survivor' && !e.v.flags.aideContact));
  assert.ok(ends.some((e) => e.passage === 'Epilogue_Survivor' && e.v.flags.aideContact));
});

test('Markova is reached only through Belova', () => {
  const withContact = ends.filter((e) => e.v.flags.markovaContact);
  assert.ok(withContact.length > 0);
  for (const e of withContact) {
    const i = e.path.findIndex((s) => s.endsWith('→ A1_Call_Belova'));
    const j = e.path.findIndex((s) => s.endsWith('→ A1_Markova_Ring'));
    assert.ok(i !== -1 && j > i, 'Markova rang without Belova passing on the number');
  }
});

// ---- Phase 4: alignment and relationships ----
test('no leaning is tied to one ending: each can still reach several from Rudin\'s order', () => {
  for (const lean of ['loyalty', 'reform', 'survival', 'torn']) {
    const got = orderByLeaning[lean];
    assert.ok(got, `no ${lean} player reached Rudin's order`);
    for (const e of ['survivor', 'loyalist', 'scapegoat']) assert.ok(got.has(e), `${lean} cannot reach ${e}`);
  }
  for (const lean of ['reform', 'survival', 'torn']) assert.ok(orderByLeaning[lean].has('witness'), `${lean} cannot reach witness`);
});

test('every alignment opportunity and relationship effect occurs on some path', () => {
  const flags = ['handedPersonally', 'serviceGate', 'askedWhoWrote', 'rudinSigned', 'signedForPacket',
    'markovaViaBelova', 'rudinProtected', 'rudinNamedYou', 'markovaProtects'];
  for (const f of flags) assert.ok(ends.some((e) => e.v.flags[f]), `flag ${f} never set`);
  for (const p of ['A1_Rudin_Access', 'A1_Zaitsev', 'A3_Question', 'A2_Press', 'A2_Rudin', 'A2_Meeting', 'A2_Meeting_Paper', 'A2_Meeting_End', 'A3_Call_Markova', 'A2_Rudin_Margin', 'A2_Rudin_End', 'A3_Shredder', 'A3_Act', 'P_Box_Twelve', 'A2_Archive_Ask']) assert.ok(seenPassages.has(p), `${p} never reached`);
});

test('players can progress despite damaged relationships', () => {
  const damaged = ends.filter((e) => e.v.trust.rudin <= -1 && e.v.trust.zaitsev <= 0 && e.v.trust.belova <= -1);
  assert.ok(damaged.length > 0);
  const endings = new Set(damaged.map((e) => e.passage));
  assert.ok(endings.has('Epilogue_Survivor') && endings.has('Epilogue_Loyalist'), [...endings].join(', '));
});

// ---- Phase 5: the Witness storyline ----
test('the Witness is reached in every major variation', () => {
  const w = ends.filter((e) => e.passage === 'Epilogue_Witness');
  const has = (k) => w.some((e) => setup.witnessCircumstances(e.v).includes(k));
  for (const k of ['originalGiven', 'copyGiven', 'viaBelova', 'markovaTrusts', 'markovaWilling', 'markovaWary',
    'sourceProtected', 'belovaCorroborates', 'showedEarly', 'registerGiven', 'promiseBroken', 'askedWhoWrote',
    'motive-reform', 'motive-loyalty', 'motive-survival', 'motive-silent', 'motive-unasked', 'sergeiWaiting']) {
    assert.ok(has(k), `no Witness ending with ${k}`);
  }
  assert.ok(w.some((e) => !setup.witnessCircumstances(e.v).includes('sourceProtected')), 'a Witness whose name is printed');
});

test('the press route does not force the Witness, and the Witness does not need the press route', () => {
  const press = new Set(ends.filter((e) => e.v.flags.route === 'witness').map((e) => e.passage));
  assert.deepEqual([...press].sort(), Object.values(setup.ENDINGS).sort());
  assert.ok(ends.some((e) => e.passage === 'Epilogue_Witness' && e.v.flags.route === 'survivor'));
  assert.ok(ends.every((e) => e.passage !== 'Epilogue_Witness' || e.path.some((s) => s.endsWith('→ A3_Call_Markova'))),
    'every disclosure goes through the call to Markova');
});

test('the Witness storyline is playable from the title screen (scripted walkthrough)', () => {
  const steps = [
    'Report for duty', 'Go to work', 'Open the routing slip', 'return', 'Take the routing slip down',
    'ask gently', 'canteen', '(agree)', 'Answer the phone', '(admit it)', 'Monday', 'Staraya',
    '(comply quietly)', 'Read the draft telegram', 'return', 'Search the registry terminal', 'return',
    'Open Packet 7/С', 'return', 'Answer the phone', 'Tell her about the draft', 'Answer the phone', '(agree)',
    'Type a carbon copy', 'Tuesday', 'Go to the archive', 'Phone Lena Markova', 'Chistye Prudy',
    'read what was decided', 'Keep the briefcase shut', 'That night', 'Wednesday', 'Friday',
    'Phone Lena Markova', 'registered on the fourteenth', 'December',
  ];
  let [name, v] = sim.newGame();
  for (const step of steps) {
    const live = structuredClone(v);
    const { choices } = sim.view(name, live);
    const c = choices.find((x) => x.label.includes(step));
    assert.ok(c, `at ${name}: no choice "${step}" among ${choices.map((x) => x.label).join(' | ')}`);
    [name, v] = sim.take(c, live);
  }
  assert.equal(name, 'Epilogue_Witness');
  assert.equal(setup.packet(v).copy, 'disclosed');
  assert.equal(setup.packet(v).original, 'destroyed');
  assert.ok(v.exposure < setup.EXPOSURE_THRESHOLD);
  assert.match(sim.render(name, v), /quoted your carbon copy/);
});

// ---- Phase 6: the Loyalist storyline ----
test('the Loyalist is reached in every major variation', () => {
  const l = ends.filter((e) => e.passage === 'Epilogue_Loyalist');
  const has = (k) => l.some((e) => setup.loyalistCircumstances(e.v).includes(k));
  for (const k of ['handedPersonally', 'surrenderedEarly', 'returnedByRudin', 'shreddedHimself', 'rudinProtected',
    'rudinVouches', 'rudinDistrusts', 'reportedBelova', 'confessedBelova', 'copyExisted', 'hidCopy', 'copyToRudin',
    'pledge-party', 'pledge-man', 'pledge-question', 'indexSaved', 'indexFed', 'indexAlone', 'signedAct', 'refusedAct',
    'toldRudin', 'liedToRudin', 'leaning-loyalty', 'leaning-reform', 'leaning-survival', 'leaning-torn']) {
    assert.ok(has(k), `no Loyalist ending with ${k}`);
  }
  assert.ok(l.some((e) => e.v.flags.shreddedOriginal), 'Volkov shreds the original with his own hands');
  assert.ok(l.some((e) => !e.v.flags.shreddedOriginal && e.v.flags.finalDecision === 'destroyed'), 'or box twelve goes without him');
});

test('the Rudin route does not force the Loyalist: a returned packet or a hidden copy reopens every ending', () => {
  const rudin = new Set(ends.filter((e) => e.v.flags.route === 'loyalist').map((e) => e.passage));
  assert.deepEqual([...rudin].sort(), Object.values(setup.ENDINGS).sort());
  const returned = new Set(ends.filter((e) => e.v.flags.packetReturned).map((e) => e.passage));
  assert.deepEqual([...returned].sort(), Object.values(setup.ENDINGS).sort());
  assert.ok(ends.some((e) => e.v.flags.hidCopy && e.passage === 'Epilogue_Survivor'));
  for (const e of ends) if (e.v.flags.packetReturned) assert.ok(e.v.trust.rudin >= 2 || e.v.flags.finalDecision, 'only a trusting Rudin gives it back');
  assert.ok(ends.every((e) => !['destroyed', 'surrendered'].includes(e.v.flags.finalDecision) || e.path.some((s) => s.endsWith('→ A3_Act'))),
    'every compliance goes through Rudin\'s record');
});

test('the Loyalist storyline is playable from the title screen (scripted walkthrough)', () => {
  const steps = [
    'Report for duty', 'Go to work', 'Open the routing slip', 'return', 'Take the routing slip down',
    'ask gently', 'canteen', '(warn her)', 'Answer the phone', '(admit it)', 'Monday', 'Staraya',
    '(comply eagerly)', 'Read the draft telegram', 'return', 'Search the registry terminal', 'return',
    'Open Packet 7/С', 'return', 'Answer the phone', 'report the call', 'Type a carbon copy', 'Tuesday',
    'Go to the archive', 'Give the file to Rudin', 'Fetch the carbon copy', 'belongs to the Party', 'That night',
    'Wednesday', 'Friday', 'Feed Packet 7/С into the shredder yourself', 'Take the other end of the drawer', 'Sign it yourself', 'December',
  ];
  let [name, v] = sim.newGame();
  for (const step of steps) {
    const live = structuredClone(v);
    const { choices } = sim.view(name, live);
    const c = choices.find((x) => x.label.includes(step));
    assert.ok(c, `at ${name}: no choice "${step}" among ${choices.map((x) => x.label).join(' | ')}`);
    [name, v] = sim.take(c, live);
  }
  assert.equal(name, 'Epilogue_Loyalist');
  assert.ok(v.flags.packetReturned);
  assert.deepEqual({ ...setup.packet(v) }, { original: 'destroyed', copy: 'destroyed' });
  assert.match(sim.render(name, v), /Rudin gave Packet 7\/С back to you to destroy/);
});

// ---- Phase 7: the Scapegoat storyline ----
// The Scapegoat sequence (Scapegoat_Questioning → Epilogue_Scapegoat) comes after the
// ending is resolved, so the explorer stops at its first passage. Its two passages read
// the game only through setup.scapegoatCircumstances (tests/scapegoat.test.mjs checks
// this), so every reachable variation is one distinct circumstance list. Each one, with
// each of Volkov's four answers, is played through to the epilogue here: exhaustive
// over every Scapegoat state the simulation reaches.
const scapegoatEnds = ends.filter((e) => e.passage === setup.ENDINGS.scapegoat);
const scapegoatVariants = new Map();
for (const e of scapegoatEnds) {
  const sig = setup.scapegoatCircumstances(e.v).join('|');
  if (!scapegoatVariants.has(sig)) scapegoatVariants.set(sig, e.v);
}

test('every reachable Scapegoat variation plays through the questioning to the epilogue', () => {
  assert.ok(scapegoatEnds.length > 1000 && scapegoatVariants.size > 100, `${scapegoatEnds.length} states, ${scapegoatVariants.size} variations`);
  for (const v of scapegoatVariants.values()) {
    const live = structuredClone(v);
    const { choices } = sim.view(setup.ENDINGS.scapegoat, live);
    assert.equal(choices.length, 4, 'four answers, no way out of the ending');
    const q = sim.render(setup.ENDINGS.scapegoat, v);
    assert.match(q, /makes a shape/);
    assert.doesNotMatch(q, /undefined|NaN|\[object/);
    for (const c of choices) {
      const [name, w] = sim.take(c, structuredClone(live));
      assert.equal(name, 'Epilogue_Scapegoat');
      const t = sim.render(name, w);
      assert.match(t, /You have not been charged with anything/);
      assert.doesNotMatch(t, /undefined|NaN|\[object/);
      assert.equal(setup.resolveEnding(w), 'scapegoat', 'answering changes nothing mechanical');
    }
  }
});

test('the Scapegoat is reached from every route and every final decision, in every major variation', () => {
  const keys = new Set(scapegoatEnds.flatMap((e) => setup.scapegoatCircumstances(e.v)));
  for (const k of ['decision-kept', 'decision-disclosed', 'decision-destroyed', 'decision-surrendered',
    'heldOriginal', 'heldCopy', 'originalGiven', 'copyGiven', 'handedPersonally', 'surrenderedEarly', 'shreddedHimself', 'boxTwelve',
    'returnedByRudin', 'copyTyped', 'hidCopy', 'listAtDoor', 'listOfStaff', 'serviceGate', 'restrictedRegister', 'rudinRequest',
    'rudinNotebook', 'destructionRecord', 'belovaReport', 'belovaConfession', 'boulevard', 'printedName',
    'rudinBlames', 'rudinTried', 'rudinSilent', 'legalQuestionRecorded', 'lieRecorded', 'askedWhoWrote',
    'zaitsevConfirms', 'zaitsevRegister', 'zaitsevSilent', 'promisedZaitsev', 'belovaBetrayed', 'belovaStatement', 'belovaDistant',
    'markovaKeptName', 'markovaPrinted', 'markovaNoDocument', 'sergeiCalled', 'sergeiPromiseBroken', 'sergeiRefused',
    'mixed', 'lean-loyalty', 'lean-reform', 'lean-survival']) {
    assert.ok(keys.has(k), `no Scapegoat with ${k}`);
  }
  const routes = new Set(scapegoatEnds.map((e) => e.v.flags.route));
  assert.deepEqual([...routes].sort(), ['loyalist', 'survivor', 'witness']);
});

// ---- Phases 8–9: optional documents ----
test('all four endings are reached without opening the optional documents', () => {
  const reached = new Set(ends.filter((e) => ['d6', 'd7', 'd8', 'd9'].every((d) => !(e.v.docs[d] && e.v.docs[d].seen))).map((e) => e.passage));
  assert.deepEqual([...reached].sort(), Object.values(setup.ENDINGS).sort());
  assert.ok(ends.every((e) => ['d6', 'd7', 'd8', 'd9'].every((d) => e.v.tray.includes(d))), 'and every one of them was delivered to the tray');
});
