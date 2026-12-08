// The Loyalist storyline (Phase 6): the mechanics in src/scripts/logic/loyalist.js,
// and the conditional narrative of A2_Rudin … Epilogue_Loyalist, interpreted from the
// real passages by tests/helpers/simulate.mjs (logic only, not a browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSimulator } from './helpers/simulate.mjs';

const sim = createSimulator();
const { setup } = sim;

/** A game that has just given the packet to Rudin in Act II. */
function onRudin({ copy = false, trust = 0, extra = () => {} } = {}) {
  const v = structuredClone(setup.newGame());
  v.act = 'act2';
  setup.setDoc(v, 'd4', 'seen');
  if (copy) { setup.decideFiling(v, 'copied'); } else { setup.decideFiling(v, 'kept'); }
  v.trust.rudin = trust;
  extra(v);
  assert.equal(setup.decideRoute(v, 'rudin'), true);
  return v;
}
/** The same game on Friday, before Rudin's order. */
function friday(opts) { const v = onRudin(opts); v.act = 'act3'; return v; }
const choice = (name, v, re) => {
  const c = sim.view(name, structuredClone(v)).choices.find((x) => re.test(x.label));
  assert.ok(c, `${name}: no choice matching ${re} among ${sim.view(name, structuredClone(v)).choices.map((x) => x.label).join(' | ')}`);
  return c;
};
// Like the explorer: the passage runs first (A3_Order may hand the packet back), then
// the choice is taken from that state.
const go = (name, v, re) => {
  const live = structuredClone(v);
  const { choices } = sim.view(name, live);
  const c = choices.find((x) => re.test(x.label));
  assert.ok(c, `${name}: no choice matching ${re} among ${choices.map((x) => x.label).join(' | ')}`);
  return sim.take(c, live);
};
const has = (name, v, re) => sim.view(name, structuredClone(v)).choices.some((x) => re.test(x.label));
/** Play from A2_Rudin through the two questions to the night. */
function actTwo(v, answer, pledge) {
  let [n, w] = go('A2_Rudin', v, answer);
  assert.equal(n, 'A2_Rudin_Margin');
  [n, w] = go(n, w, pledge);
  assert.equal(n, 'A2_Rudin_End');
  return [n, w];
}
/** From Rudin's order on Friday, comply (or another final choice) and go to the epilogue. */
function actThree(v, final = /shredder|Do as you are told/, index = /other end|Feed the drawer/, sign = /Sign as witness/) {
  let [n, w] = go('A3_Order', v, final);
  if (n === 'A3_Shredder') {
    [n, w] = has(n, w, /Rudin sends for you/) ? go(n, w, /Rudin sends for you/) : go(n, w, index);
    assert.equal(n, 'A3_Act');
    [n, w] = go(n, w, sign);
  }
  assert.equal(n, 'A3_Exit');
  const exit = sim.render(n, w);
  [n, w] = go(n, w, /December 1991|September 1991/);
  return { name: n, v: w, exit };
}

// ---- Mechanics ----
test('Rudin\'s question: nobody, the carbon copy, or Belova', () => {
  const plain = onRudin();
  assert.deepEqual({ ...setup.rudinAnswers(plain) }, { nobody: true, copy: false, belova: false });
  const c = onRudin({ copy: true });
  assert.equal(setup.packet(c).copy, 'concealed', 'the copy is Volkov\'s to answer for');
  const hid = structuredClone(c); setup.answerRudin(hid, 'nobody');
  assert.ok(hid.flags.hidCopy); assert.equal(setup.packetHeld(hid), 'copy');
  const gave = structuredClone(c); const e = gave.exposure; setup.answerRudin(gave, 'copy');
  assert.equal(setup.packet(gave).copy, 'surrendered'); assert.equal(gave.exposure, e + 1); assert.equal(gave.trust.rudin, c.trust.rudin + 1);
  const b = onRudin({ extra: (v) => { v.flags.toldBelova = true; v.trust.belova = 3; } });
  assert.equal(setup.rudinAnswers(b).belova, true);
  setup.answerRudin(b, 'belova');
  assert.equal(b.trust.belova, 1); assert.ok(b.flags.confessedBelova);
  const bc = onRudin({ copy: true, extra: (v) => { v.flags.toldBelova = true; } });
  setup.answerRudin(bc, 'belova');
  assert.ok(bc.flags.hidCopy, 'naming Belova is not handing over the copy');
  assert.match(choice('A2_Rudin', onRudin({ copy: true, extra: (v) => { v.flags.toldBelova = true; } }), /Irina Belova/).label, /carbon copy stays in your drawer/);
  assert.equal(setup.answerRudin(plain, 'copy'), false, 'no copy to hand over');
  const reported = onRudin({ extra: (v) => { v.flags.toldBelova = true; v.flags.reportedBelova = true; } });
  assert.equal(setup.rudinAnswers(reported).belova, false);
});

test('Rudin\'s initials: the Party, the man, or a question', () => {
  const party = onRudin(); setup.pledgeToRudin(party, 'party');
  assert.equal(party.trust.rudin, 0); assert.equal(party.pulls.loyalty, 3);
  const man = onRudin(); setup.pledgeToRudin(man, 'man');
  assert.equal(man.trust.rudin, 2); assert.equal(man.pulls.survival, 2);
  const q = onRudin(); setup.pledgeToRudin(q, 'question');
  assert.equal(q.trust.rudin, 0, 'a question costs a Rudin who does not trust him');
  const q2 = onRudin({ trust: 1 }); setup.pledgeToRudin(q2, 'question');
  assert.equal(q2.trust.rudin, 2, 'a Rudin who trusts him answers it');
  assert.throws(() => setup.pledgeToRudin(q, 'nothing'));
});

test('a trusting Rudin hands the packet back on Friday; a wary one does not', () => {
  const t = friday({ trust: 1 }); // +1 for bringing it on Tuesday
  assert.equal(setup.rudinWillReturn(t), true);
  setup.rudinReturnsPacket(t);
  assert.equal(setup.packetHeld(t), 'original');
  assert.equal(setup.rudinReturnsPacket(t), false, 'once only');
  assert.equal(setup.alignmentOptions({ ...t, pulls: { loyalty: 9, reform: 0, survival: 0 } }).handToRudin, false);
  const w = friday();
  assert.equal(setup.rudinWillReturn(w), false);
  const handed = friday({ trust: 1 }); handed.flags.route = 'survivor';
  assert.equal(setup.rudinWillReturn(handed), false, 'only what was surrendered on the Rudin route');
});

test('the card index and the record of destruction', () => {
  const v = setup.newGame();
  setup.cardIndex(v, 'saved'); assert.equal(v.trust.zaitsev, 1);
  const f = setup.newGame(); setup.cardIndex(f, 'fed'); assert.equal(f.trust.zaitsev, -1); assert.equal(f.pulls.loyalty, 1);
  assert.throws(() => setup.cardIndex(f, 'burned'));
  const s = setup.newGame(); setup.signAct(s, true); assert.equal(s.exposure, 1); assert.equal(s.trust.rudin, 1);
  const r = setup.newGame(); setup.signAct(r, false); assert.equal(r.exposure, 0); assert.equal(r.trust.rudin, -1);
});

// ---- Act II ----
test('A2_Rudin: his reasons, his uncertainty, and what he remembers', () => {
  const text = sim.render('A2_Rudin', onRudin());
  for (const re of [/A list like this is not a crime/, /If the Committee holds/, /never before not known/, /a paper goes where it is sent/, /Copies are how secrets become rumours/]) assert.match(text, re);
  assert.match(sim.render('A2_Rudin', onRudin({ extra: (v) => { v.flags.toldRudin = true; } })), /only man in this sector who did/);
  assert.match(sim.render('A2_Rudin', onRudin({ extra: (v) => { v.flags.liedToRudin = true; } })), /you had never seen it/);
  assert.match(sim.render('A2_Rudin', onRudin({ extra: (v) => { v.flags.reportedBelova = true; } })), /Belova's telephone call/);
  assert.match(sim.render('A2_Rudin', onRudin({ trust: 1 })), /almost grateful/);
  assert.match(sim.render('A2_Rudin', onRudin({ trust: -2 })), /Why not on Monday/);
  assert.match(sim.render('A2_Rudin', onRudin({ copy: true })), /Zaitsev himself brings up the grey folder/);
});

test('A2_Rudin: the copy question is honest about what Volkov keeps', () => {
  const c = onRudin({ copy: true });
  assert.match(choice('A2_Rudin', c, /Nobody/).label, /carbon copy stays in your drawer/);
  assert.ok(has('A2_Rudin', c, /Fetch the carbon copy/));
  assert.ok(!has('A2_Rudin', onRudin(), /Fetch the carbon copy/));
  assert.ok(!has('A2_Rudin', onRudin(), /Irina Belova/));
  assert.ok(has('A2_Rudin', onRudin({ extra: (v) => { v.flags.toldBelova = true; } }), /Irina Belova/));
  const [, hid] = go('A2_Rudin', c, /Nobody/);
  assert.match(sim.render('A2_Rudin_Margin', hid), /keep your face still/);
  const [, gave] = go('A2_Rudin', c, /Fetch the carbon copy/);
  assert.match(sim.render('A2_Rudin_Margin', gave), /I will also remember that you made it/);
});

test('A2_Rudin_Margin and A2_Rudin_End: Rudin at high and low trust', () => {
  const warm = go('A2_Rudin', onRudin({ trust: 1 }), /Nobody/)[1];
  assert.match(sim.render('A2_Rudin_Margin', warm), /In this building you do not ask who drafted a paper/);
  const cold = go('A2_Rudin', onRudin({ trust: -2 }), /Nobody/)[1];
  assert.match(sim.render('A2_Rudin_Margin', cold), /lays his hand flat over the margin/);
  const replies = { party: /special section is a man called Kostin/, man: /we understand each other/ };
  for (const [p, re] of Object.entries(replies)) {
    const [n, w] = actTwo(onRudin(), /Nobody/, p === 'party' ? /belongs to the Party/ : /never saw the margin/);
    assert.match(sim.render(n, w), re);
    assert.equal(w.flags.rudinPledge, p);
  }
  assert.match(sim.render(...actTwo(onRudin({ trust: 1 }), /Nobody/, /Who gave it/)), /A man who telephoned/);
  assert.match(sim.render(...actTwo(onRudin(), /Nobody/, /Who gave it/)), /not a question a referent asks/);
  const [n, w] = actTwo(onRudin(), /Nobody/, /never saw/);
  assert.match(sim.render(n, w), /you send them to me/);
  assert.equal(go(n, w, /That night/)[0], 'A2_Night');
});

// ---- Act III ----
test('A3_Order: Rudin hands a trusted Volkov the packet, and every choice reopens', () => {
  const t = friday({ trust: 1 });
  const shown = sim.view('A3_Order', structuredClone(t));
  const text = sim.render('A3_Order', t);
  assert.match(text, /You can take it to the shredder/);
  const labels = shown.choices.map((c) => c.label).join(' | ');
  assert.match(labels, /briefcase/);
  assert.doesNotMatch(labels, /Carry Packet 7\/С to Rudin yourself/);
  const w = friday();
  assert.match(sim.render('A3_Order', w), /already in Rudin's safe/);
  assert.ok(!has('A3_Order', w, /briefcase/));
});

test('A3_Order: a hidden carbon copy keeps the other endings open', () => {
  const v = friday({ copy: true });
  setup.answerRudin(v, 'nobody');
  assert.match(sim.render('A3_Order', v), /Rudin does not know it exists/);
  assert.ok(has('A3_Order', v, /carbon copy of Packet 7\/С into your briefcase/));
  const kept = actThree(v, /briefcase/);
  assert.equal(kept.name, 'Epilogue_Survivor');
});

test('compliance goes through the shredding room and Rudin\'s record', () => {
  const v = friday({ extra: (x) => { x.trust.zaitsev = 1; } });
  let [n, w] = go('A3_Order', v, /Do as you are told/);
  assert.equal(n, 'A3_Shredder');
  assert.match(sim.render(n, w), /empties his safe into the machine himself/);
  assert.match(sim.render(n, w), /Not the index/);
  [n, w] = go(n, w, /other end of the drawer/);
  assert.ok(w.flags.savedIndex);
  assert.equal(n, 'A3_Act');
  assert.match(sim.render(n, w), /On mine\. It is the last thing/);
  const signed = go(n, w, /Sign as witness/);
  assert.equal(signed[0], 'A3_Exit');
  assert.match(sim.render(...signed), /Your signature is in Rudin's breast pocket/);
  const alone = friday();
  const [n2, w2] = go('A3_Order', alone, /Do as you are told/);
  assert.match(sim.render(n2, w2), /does not ask anyone for help/);
  assert.ok(has(n2, w2, /Rudin sends for you/));
});

test('A3_Shredder: shredding by his own hand, Belova, and the hidden copy', () => {
  const t = friday({ trust: 1 });
  const [n, w] = go('A3_Order', t, /Feed Packet 7\/С into the shredder yourself/);
  assert.match(sim.render(n, w), /You feed Packet 7\/С into the machine yourself/);
  const h = friday({ copy: true, extra: (x) => { x.flags.toldBelova = true; x.trust.belova = 2; } });
  setup.answerRudin(h, 'nobody');
  const [n2, w2] = go('A3_Order', h, /carbon copy of Packet 7\/С into the shredder/);
  assert.match(sim.render(n2, w2), /the one Rudin never knew about/);
  assert.match(sim.render(n2, w2), /“Is it in there\?”/);
  const conf = friday({ extra: (x) => { x.flags.toldBelova = true; x.trust.belova = 3; } });
  setup.answerRudin(conf, 'belova');
  assert.match(sim.render(...go('A3_Order', conf, /into the shredder/)), /puts it down on the far side of the room/);
});

// ---- Epilogue ----
test('Epilogue_Loyalist: surrendered, carried in person, returned, or shredded', () => {
  const early = actThree(friday());
  assert.equal(early.name, 'Epilogue_Loyalist');
  const t = sim.render(early.name, early.v);
  assert.match(t, /went into Rudin's safe, and on 23 August into a canvas bag/);
  const returned = actThree(friday({ trust: 1 }), /Feed Packet 7\/С into the shredder yourself/);
  assert.match(sim.render(returned.name, returned.v), /Rudin gave Packet 7\/С back to you to destroy/);
  const own = setup.newGame(); own.act = 'act3'; setup.setDoc(own, 'd4', 'seen'); setup.movePacket(own, 'original', 'concealed');
  assert.match(sim.render(actThree(own, /Feed Packet 7\/С into the shredder yourself/).name, actThree(own, /Feed Packet 7\/С into the shredder yourself/).v), /You fed Packet 7\/С into the shredder yourself/);
  const filed = setup.newGame(); filed.act = 'act3'; setup.setDoc(filed, 'd4', 'seen'); setup.movePacket(filed, 'original', 'registry');
  const f = actThree(filed, /Do as you are told/);
  assert.match(sim.render(f.name, f.v), /went into the shredder with the rest of box twelve/);
  const pers = setup.newGame(); pers.act = 'act3'; setup.setDoc(pers, 'd4', 'seen'); setup.movePacket(pers, 'original', 'concealed'); pers.pulls.loyalty = 3;
  const p = actThree(pers, /Carry Packet 7\/С to Rudin yourself/);
  assert.equal(p.name, 'Epilogue_Loyalist');
  assert.match(sim.render(p.name, p.v), /went into Rudin's safe/);
});

test('Epilogue_Loyalist: original and carbon-copy variations', () => {
  const gave = friday({ copy: true, trust: -1 }); setup.answerRudin(gave, 'copy');
  assert.match(sim.render(...Object.values(actThree(gave)).slice(0, 2)), /Your carbon copy went with it/);
  const hid = friday({ copy: true }); setup.answerRudin(hid, 'nobody');
  const h = actThree(hid, /carbon copy of Packet 7\/С into the shredder/);
  assert.match(sim.render(h.name, h.v), /You told him there were no copies, and now it is true/);
});

test('Epilogue_Loyalist: Rudin, Belova, Zaitsev, protection and the record', () => {
  const vouch = friday({ trust: 2 });
  const vv = actThree(vouch, /Feed Packet 7\/С into the shredder yourself/);
  const tv = sim.render(vv.name, vv.v);
  assert.match(tv, /Rudin found you work/);
  const cold = friday({ trust: -3 });
  const cv = actThree(cold, /Do as you are told/, undefined, /Sign it yourself/);
  const tc = sim.render(cv.name, cv.v);
  assert.match(tc, /You were not one of them/);
  assert.match(tc, /He signed it alone/);
  const rep = friday({ extra: (x) => { x.flags.reportedBelova = true; } });
  assert.match(sim.render(...Object.values(actThree(rep)).slice(0, 2)), /knows that you reported her call/);
  const saved = friday({ extra: (x) => { x.trust.zaitsev = 1; } });
  assert.match(sim.render(...Object.values(actThree(saved, undefined, /other end/)).slice(0, 2)), /somewhere dry/);
  const fed = friday({ extra: (x) => { x.trust.zaitsev = 1; } });
  assert.match(sim.render(...Object.values(actThree(fed, undefined, /Feed the drawer/)).slice(0, 2)), /did not say goodbye/);
  const prot = friday({ trust: 1 }); prot.exposure = 2;
  const pv = actThree(prot, /Feed Packet 7\/С into the shredder yourself/, undefined, /Sign it yourself/);
  assert.ok(pv.v.flags.rudinProtected);
  assert.match(sim.render(pv.name, pv.v), /Your name was on no list/);
});

test('Epilogue_Loyalist: Rudin\'s initials and the leaning', () => {
  const pledges = { party: [/belongs to the Party/, /no Party now for it to belong to/], man: [/never saw the margin/, /one thing you still have that he needs/], question: [/Who gave it/, /nobody left to ask/] };
  for (const [, [label, re]] of Object.entries(pledges)) {
    const [, w] = actTwo(onRudin(), /Nobody/, label);
    w.act = 'act3';
    assert.match(sim.render(...Object.values(actThree(w)).slice(0, 2)), re);
  }
  const lean = friday(); lean.pulls = { loyalty: 9, reform: 0, survival: 0 };
  assert.match(sim.render(...Object.values(actThree(lean)).slice(0, 2)), /You still believe you did the right thing/);
  const surv = friday(); surv.pulls = { loyalty: 0, reform: 0, survival: 6 };
  assert.match(sim.render(...Object.values(actThree(surv)).slice(0, 2)), /You did what kept your family safe/);
  const torn = friday(); torn.pulls = { loyalty: 4, reform: 0, survival: 5 }; // complying adds loyalty: level
  assert.match(sim.render(...Object.values(actThree(torn)).slice(0, 2)), /Some days you think you served the Party/);
});

test('Epilogue_Loyalist: no numbers, no verdict, and the history it cites', () => {
  const text = sim.passages.get('Epilogue_Loyalist').text;
  assert.doesNotMatch(text, /\$exposure|\$pulls|\$trust\.\w+\s*(?:gte|lte|is)\s*-?\d[^>]*>>[^<]*\d/);
  assert.doesNotMatch(text, /coward|traitor|you chose (correctly|well|wrongly)/i);
  for (const n of text.matchAll(/<<note "([^"]+)">>/g)) assert.ok(setup.notes[n[1]], n[1]);
  assert.match(text, /<<note "cpsu-suspended">>/);
  assert.match(text, /<<note "gorbachev-resignation">>/);
});

test('the Loyalist route can still end as the Scapegoat', () => {
  const v = friday({ copy: true, trust: -2 }); setup.answerRudin(v, 'copy');
  v.exposure = 4; // Rudin neither protects nor names him; signing the record is the last risk
  const r = actThree(v, /to the shredder/, undefined, /Sign as witness/);
  assert.equal(r.name, 'Scapegoat_Questioning');
  assert.match(r.exit, /Then he looks at a list/);
});

test('new Russian terms are in the glossary and used', () => {
  const all = [...sim.passages.values()].map((p) => p.text).join('\n');
  for (const id of ['akt', 'partbilet']) {
    assert.ok(setup.glossary[id], id);
    assert.match(all, new RegExp(`<<ru "${id}"`));
  }
});
