// The Witness storyline (Phase 5): the mechanics in src/scripts/logic/witness.js,
// and the conditional narrative of A2_Press … Epilogue_Witness, interpreted from the
// real passages by tests/helpers/simulate.mjs (logic only, not a browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSimulator } from './helpers/simulate.mjs';

const sim = createSimulator();
const { setup } = sim;

/** A game on the press route, just arranged at the archive (Act II). */
function onPress({ copy = false, viaBelova = false, extra = () => {} } = {}) {
  const v = structuredClone(setup.newGame());
  v.act = 'act2';
  setup.setDoc(v, 'd4', 'seen');
  if (copy) { setup.movePacket(v, 'copy', 'concealed'); setup.movePacket(v, 'original', 'registry'); }
  else setup.movePacket(v, 'original', 'concealed');
  if (viaBelova) { v.flags.markovaRefused = true; v.trust.belova = 2; }
  else { v.flags.markovaContact = true; v.trust.markova = 1; }
  extra(v);
  assert.equal(setup.decideRoute(v, 'press'), true);
  return v;
}
/** The same game at Rudin's order on Friday. */
function atOrder(opts) {
  const v = onPress(opts);
  v.act = 'act3';
  return v;
}
const choice = (name, v, re) => {
  const c = sim.view(name, structuredClone(v)).choices.find((x) => re.test(x.label));
  assert.ok(c, `${name}: no choice matching ${re}`);
  return c;
};
const go = (name, v, re) => sim.take(choice(name, v, re), structuredClone(v));

// ---- Mechanics ----
test('telling Markova why strengthens the motivation named; silence strengthens none', () => {
  for (const m of ['reform', 'loyalty', 'survival']) {
    const v = setup.newGame();
    setup.tellMarkovaWhy(v, m);
    assert.equal(v.pulls[m], 1);
    assert.equal(v.flags.witnessMotive, m);
  }
  const s = setup.newGame();
  setup.tellMarkovaWhy(s, 'silent');
  assert.deepEqual({ ...s.pulls }, { loyalty: 0, reform: 0, survival: 0 });
  assert.throws(() => setup.tellMarkovaWhy(s, 'money'));
});

test('showing Markova the file on the boulevard: she believes it, and someone may have seen', () => {
  const v = setup.newGame();
  setup.showMarkova(v);
  assert.equal(v.trust.markova, 1);
  assert.equal(v.exposure, 1);
  assert.ok(v.flags.showedMarkova);
});

test('giving Markova the register can earn her protection, at Zaitsev\'s expense', () => {
  const plain = atOrder({ extra: (v) => { v.flags.markovaContact = true; } });
  plain.trust.markova = 1; plain.exposure = 4;
  setup.decideFinal(plain, 'disclosed');
  assert.equal(setup.resolveEnding(plain), 'scapegoat', 'without protection his name travels with the file');
  const reg = atOrder();
  reg.trust.markova = 1; reg.exposure = 4; reg.trust.zaitsev = 1;
  setup.giveRegister(reg);
  setup.decideFinal(reg, 'disclosed');
  assert.equal(reg.trust.zaitsev, 0);
  assert.ok(reg.flags.markovaProtects);
  assert.equal(setup.resolveEnding(reg), 'witness');
});

test('Witness circumstances record the new choices', () => {
  const v = atOrder({ copy: true, extra: (x) => { x.flags.promisedZaitsev = true; x.flags.aideContact = true; } });
  setup.tellMarkovaWhy(v, 'survival');
  setup.showMarkova(v);
  setup.giveRegister(v);
  setup.decideFinal(v, 'disclosed');
  const w = setup.witnessCircumstances(v);
  for (const k of ['copyGiven', 'arrangedEarly', 'showedEarly', 'registerGiven', 'promiseBroken', 'motive-survival', 'sergeiWaiting'])
    assert.ok(w.includes(k), k);
  const u = setup.newGame(); setup.movePacket(u, 'original', 'disclosed');
  assert.ok(setup.witnessCircumstances(u).includes('motive-unasked'), 'a Witness who never met her in Act II');
});

// ---- Act II: the press ----
test('A2_Press: Markova directly, or through Belova', () => {
  const direct = sim.render('A2_Press', onPress());
  assert.match(direct, /I know your voice/);
  assert.doesNotMatch(direct, /Irina Sergeyevna Belova/);
  const via = sim.render('A2_Press', onPress({ viaBelova: true }));
  assert.match(via, /Irina Sergeyevna Belova/);
  assert.match(via, /I will ask her for you/);
  assert.match(via, /Irina's honest man/);
  assert.match(sim.render('A2_Press', onPress({ copy: true })), /carbon copy/);
  const [next] = go('A2_Press', onPress(), /Chistye Prudy/);
  assert.equal(next, 'A2_Meeting');
});

test('A2_Meeting: Markova responds to trust and to what Volkov did before', () => {
  const warm = onPress(); // trust 1 + 1 for arranging directly
  assert.equal(warm.trust.markova, 2);
  assert.match(sim.render('A2_Meeting', warm), /already made up her mind about you/);
  const wary = onPress({ viaBelova: true });
  assert.equal(wary.trust.markova, 0);
  assert.match(sim.render('A2_Meeting', wary), /unsigned document/);
  assert.match(sim.render('A2_Meeting', onPress({ copy: true })), /your word with carbon paper behind it/);
  assert.match(sim.render('A2_Meeting', onPress()), /Don't tell me whose initials/);
  const told = sim.render('A2_Meeting', onPress({ extra: (v) => { v.flags.toldBelova = true; } }));
  assert.match(told, /Irina told me about a draft dated the fourteenth/);
  const signed = sim.render('A2_Meeting', onPress({ extra: (v) => { v.flags.signedForPacket = true; } }));
  assert.match(signed, /they know where to start looking/);
  assert.doesNotMatch(sim.render('A2_Meeting', onPress()), /restricted register|Irina told me/);
  assert.equal(sim.view('A2_Meeting', onPress()).choices.length, 4);
});

test('A2_Meeting: each answer is remembered, and Markova replies to it', () => {
  const replies = { reform: /Some of them even mean it/, loyalty: /save the Party from its own leadership/, survival: /At least that is honest/, silent: /usually lying/ };
  const labels = { reform: /read what was decided/, loyalty: /Party is not the men/, survival: /rather be the man/, silent: /Say nothing/ };
  for (const [m, re] of Object.entries(replies)) {
    const [name, v] = go('A2_Meeting', onPress(), labels[m]);
    assert.equal(name, 'A2_Meeting_Paper');
    assert.equal(v.flags.witnessMotive, m);
    assert.match(sim.render(name, v), re);
  }
});

test('A2_Meeting_Paper: opening the briefcase or keeping it shut', () => {
  const [, v] = go('A2_Meeting', onPress(), /Say nothing/);
  const [n1, shown] = go('A2_Meeting_Paper', v, /Open the briefcase/);
  const [n2, shut] = go('A2_Meeting_Paper', v, /Keep the briefcase shut/);
  assert.equal(n1, 'A2_Meeting_End'); assert.equal(n2, 'A2_Meeting_End');
  assert.equal(shown.exposure, v.exposure + 1);
  assert.equal(shown.trust.markova, v.trust.markova + 1);
  assert.equal(shut.exposure, v.exposure);
  assert.match(sim.render(n1, shown), /This is a .*God help us both/);
  assert.match(sim.render(n1, shown), /walks away towards the metro/);
  assert.match(sim.render(n2, shut), /a rumour with a registration number/);
  const copy = go('A2_Meeting_Paper', go('A2_Meeting', onPress({ copy: true, extra: (x) => { x.flags.toldBelova = true; } }), /Say nothing/)[1], /Open the briefcase/)[1];
  assert.match(sim.render('A2_Meeting_End', copy), /This is your typing/);
  assert.match(sim.render('A2_Meeting_End', copy), /what Irina described to me on Monday/);
});

test('A2_Meeting_End: her promise, Belova, Rudin, and the way on', () => {
  const warm = onPress();
  assert.match(sim.render('A2_Meeting_End', warm), /your name stays out of it/);
  const via = onPress({ viaBelova: true });
  assert.match(sim.render('A2_Meeting_End', via), /Don't ask me to keep your name out of it/);
  assert.match(sim.render('A2_Meeting_End', via), /thank Irina, not me/);
  assert.match(sim.render('A2_Meeting_End', onPress({ extra: (v) => { v.trust.belova = 2; } })), /staying at the White House tonight/);
  assert.match(sim.render('A2_Meeting_End', onPress({ extra: (v) => { v.trust.rudin = -1; } })), /at your wet shoes/);
  assert.match(sim.render('A2_Meeting_End', onPress({ extra: (v) => { v.trust.rudin = 2; } })), /He does not ask where you have been/);
  const [next] = go('A2_Meeting_End', warm, /That night/);
  assert.equal(next, 'A2_Night');
});

// ---- Act III: disclosure ----
test('A3_Order hands the disclosure to the call; the call decides', () => {
  const [name, v] = go('A3_Order', atOrder(), /Phone Lena Markova/);
  assert.equal(name, 'A3_Call_Markova');
  assert.equal(v.flags.finalDecision, undefined, 'nothing is decided by picking up the phone');
  const [exit, done] = go(name, v, /on my way/);
  assert.equal(exit, 'A3_Exit');
  assert.equal(done.flags.finalDecision, 'disclosed');
  assert.match(sim.render('A3_Exit', done), /wait at the metro until five/);
});

test('A3_Call_Markova: Volkov can still change his mind', () => {
  const v = go('A3_Order', atOrder(), /Phone Lena Markova/)[1];
  const [back, w] = go('A3_Call_Markova', v, /Put the receiver down/);
  assert.equal(back, 'A3_Order');
  assert.deepEqual(w.flags, v.flags);
  assert.equal(w.exposure, v.exposure);
  const labels = sim.view('A3_Order', w).choices.map((c) => c.label).join(' | ');
  assert.match(labels, /briefcase/);
  assert.match(labels, /shredder/);
});

test('A3_Call_Markova: original or copy, and what Markova can promise', () => {
  assert.match(sim.render('A3_Call_Markova', atOrder()), /Then bring it today/);
  assert.match(sim.render('A3_Call_Markova', atOrder({ copy: true })), /Then the copy is all there is/);
  assert.match(sim.render('A3_Call_Markova', atOrder()), /Your name stays out of it/);
  assert.match(sim.render('A3_Call_Markova', atOrder({ viaBelova: true })), /can't promise you anything about your name/);
  const notArranged = atOrder(); delete notArranged.flags.pressArranged;
  assert.match(sim.render('A3_Call_Markova', notArranged), /It is Friday/);
  assert.match(sim.render('A3_Call_Markova', atOrder()), /I have your book/);
  const asked = atOrder(); asked.flags.askedWhoWrote = true;
  assert.match(sim.render('A3_Call_Markova', asked), /what Rudin said/);
  const promised = atOrder({ extra: (x) => { x.flags.promisedZaitsev = true; } });
  assert.match(choice('A3_Call_Markova', promised, /registered on the fourteenth/).label, /you promised him/);
});

// ---- Epilogue ----
/** Play the disclosure from Rudin's order to the epilogue. */
function epilogue(v, how = /on my way/) {
  let [name, w] = go('A3_Order', v, /Phone Lena Markova/);
  [name, w] = go(name, w, how);
  [name, w] = go(name, w, /December 1991/);
  assert.equal(name, 'Epilogue_Witness');
  return [sim.render(name, w), w];
}

test('Epilogue_Witness: original or carbon copy', () => {
  const [orig] = epilogue(atOrder());
  assert.match(orig, /reproduced Packet 7\/С in facsimile/);
  assert.match(orig, /questioned twice in the autumn/);
  const [copy] = epilogue(atOrder({ copy: true }));
  assert.match(copy, /quoted your carbon copy/);
  assert.match(copy, /exist now only in your typing/);
  const [corrob] = epilogue(atOrder({ copy: true, extra: (x) => { x.flags.toldBelova = true; } }), /registered on the fourteenth/);
  assert.match(corrob, /reg\. 0417\/с, entered 14 August/);
  assert.match(corrob, /Irina's statement was printed beside the copy/);
});

test('Epilogue_Witness: Markova as a source handler, and Volkov\'s name', () => {
  const [trusted] = epilogue(atOrder());
  assert.match(trusted, /She never printed your name/);
  assert.match(trusted, /Hers is the only call you get/);
  const [via] = epilogue(atOrder({ viaBelova: true }));
  assert.match(via, /Your name was in the article/);
  assert.match(via, /You were a source, and the story is finished/);
  assert.match(via, /an introduction you never repaid/);
  const [viaReg, w] = epilogue(atOrder({ viaBelova: true }), /registered on the fourteenth/);
  assert.equal(w.trust.markova, 1);
  assert.match(viaReg, /Thank you\. L\.M\./);
});

test('Epilogue_Witness: Zaitsev, Rudin, Sergei and the boulevard', () => {
  const [broken] = epilogue(atOrder({ extra: (x) => { x.flags.promisedZaitsev = true; } }), /registered on the fourteenth/);
  assert.match(broken, /You had promised Zaitsev/);
  const [kept] = epilogue(atOrder({ extra: (x) => { x.flags.promisedZaitsev = true; } }));
  assert.match(kept, /You kept that promise, at least/);
  const [hostile] = epilogue(atOrder({ extra: (x) => { x.trust.rudin = 2; } }));
  assert.match(hostile, /He was, you remember, fond of you/);
  const sergei = atOrder(); sergei.flags.aideContact = true;
  assert.match(epilogue(sergei)[0], /In September Sergei rang/);
  const shown = atOrder(); setup.showMarkova(shown);
  assert.match(epilogue(shown)[0], /the man on the boulevard/);
});

test('Epilogue_Witness: the motive Volkov gave, or none', () => {
  const lines = { reform: /They have read it/, loyalty: /There is no Party now/, survival: /It has made you known/, silent: /never learned why/ };
  for (const [m, re] of Object.entries(lines)) {
    const v = atOrder(); setup.tellMarkovaWhy(v, m);
    assert.match(epilogue(v)[0], re);
  }
  const unasked = atOrder(); delete unasked.flags.pressArranged;
  assert.match(epilogue(unasked)[0], /She never asked you why/);
});

test('Epilogue_Witness: no numbers, no verdict, and the history it cites', () => {
  const text = sim.passages.get('Epilogue_Witness').text;
  assert.doesNotMatch(text, /\$exposure|\$pulls|<<print/);
  assert.doesNotMatch(text, /you chose (correctly|well|right)|hero/i);
  for (const n of ['cpsu-suspended', 'gorbachev-resignation', 'yeltsin-tank', 'press-suspended']) assert.match(text, new RegExp(`<<note "${n}">>`));
  for (const n of text.matchAll(/<<note "([^"]+)">>/g)) assert.ok(setup.notes[n[1]], n[1]);
});

test('the Witness route can still end as the Scapegoat', () => {
  const v = atOrder({ viaBelova: true });
  v.exposure = 4;
  let [name, w] = go('A3_Order', v, /Phone Lena Markova/);
  [name, w] = go(name, w, /on my way/);
  assert.match(sim.render(name, w), /Then he looks at a list/);
  [name] = go(name, w, /September 1991/);
  assert.equal(name, 'Scapegoat_Questioning');
});

test('the Notebook stops saying "for Irina\'s sake" once Markova has her own reason', () => {
  const v = onPress({ viaBelova: true });
  assert.equal(setup.peopleNotes(v)[3], setup.relationTexts.markova.viaBelova);
  setup.showMarkova(v);
  assert.equal(setup.peopleNotes(v)[3], setup.relationTexts.markova.friendly);
});

test('a carbon copy hidden from Rudin: the original is in his safe, not box twelve', () => {
  const v = structuredClone(setup.newGame()); v.act = 'act3'; setup.setDoc(v, 'd4', 'seen');
  setup.decideFiling(v, 'copied'); setup.decideRoute(v, 'rudin'); setup.answerRudin(v, 'nobody');
  v.flags.markovaContact = true;
  assert.match(sim.render('A3_Call_Markova', v), /The original is in Rudin's safe/);
  const [, w] = go('A3_Call_Markova', v, /on my way/);
  const [, x] = go('A3_Exit', w, /December 1991|September 1991/);
  assert.match(sim.render('Epilogue_Witness', x), /went into Rudin's safe on 20 August/);
});

test('new Russian terms are in the glossary', () => {
  for (const id of ['podlinnik', 'istochnik', 'kopiya']) assert.ok(setup.glossary[id], id);
  const all = [...sim.passages.values()].map((p) => p.text).join('\n');
  for (const m of all.matchAll(/<<ru "([^"]+)"/g)) assert.ok(setup.glossary[m[1]], `unknown term ${m[1]}`);
});
