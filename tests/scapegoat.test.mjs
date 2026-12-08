// The Scapegoat ending (Phase 7): setup.scapegoatCircumstances and the narrative of
// Scapegoat_Questioning and Epilogue_Scapegoat, interpreted from the real passages by
// tests/helpers/simulate.mjs (logic only, not a browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSimulator } from './helpers/simulate.mjs';

const sim = createSimulator();
const { setup } = sim;
const Q = 'Scapegoat_Questioning';
const E = 'Epilogue_Scapegoat';

/** A game at Rudin's order on Friday, with exposure high enough for the Scapegoat. */
function friday({ held = 'original', extra = () => {} } = {}) {
  const v = structuredClone(setup.newGame());
  v.act = 'act3';
  setup.setDoc(v, 'd4', 'seen');
  if (held === 'original') setup.movePacket(v, 'original', 'concealed');
  if (held === 'copy') { setup.movePacket(v, 'copy', 'concealed'); setup.movePacket(v, 'original', 'registry'); }
  if (held === 'none') setup.movePacket(v, 'original', 'registry');
  v.exposure = 5;
  extra(v);
  return v;
}
/** Decide at Rudin's order and return the state at the start of the Scapegoat sequence. */
function decide(v, choice) {
  assert.equal(setup.decideFinal(v, choice), true, `decideFinal ${choice}`);
  assert.equal(setup.resolveEnding(v), 'scapegoat');
  return v;
}
const go = (name, v, re) => {
  const live = structuredClone(v);
  const { choices } = sim.view(name, live);
  const c = choices.find((x) => re.test(x.label));
  assert.ok(c, `${name}: no choice matching ${re} among ${choices.map((x) => x.label).join(' | ')}`);
  return sim.take(c, live);
};
const q = (v) => sim.render(Q, v);
const epi = (v, answer = /Answer what he asks/) => { const [n, w] = go(Q, v, answer); assert.equal(n, E); return sim.render(E, w); };

// ---- Architecture ----
test('the Scapegoat is still decided at A3_Exit, and its sequence cannot leave the ending', () => {
  assert.equal(setup.ENDINGS.scapegoat, Q);
  assert.ok(sim.passages.get(Q).tags.includes('ending') && sim.passages.get(E).tags.includes('ending'));
  const v = decide(friday(), 'kept');
  let [n, w] = ['A3_Exit', v];
  assert.match(sim.render(n, w), /Then he looks at a list/);
  [n, w] = go(n, w, /September 1991/);
  assert.equal(n, Q);
  const targets = sim.view(Q, structuredClone(w)).choices.map((c) => c.target || 'goto');
  assert.equal(targets.length, 4);
  for (const ans of [/everything/, /Answer what he asks/, /instructed/, /Why am I/]) {
    const [n2, w2] = go(Q, w, ans);
    assert.equal(n2, E);
    assert.equal(w2.exposure, w.exposure);
    assert.deepEqual({ ...w2.trust }, { ...w.trust });
    assert.equal(setup.resolveEnding(w2), 'scapegoat');
  }
});

test('the Scapegoat passages read the game only through setup.scapegoatCircumstances', () => {
  for (const name of [Q, E]) {
    const text = sim.passages.get(name).text
      .replace(/<<set _s to setup\.scapegoatCircumstances\(State\.variables\)>>/g, '')
      .replace(/setup\.answerInvestigator\(State\.variables, "\w+"\)/g, '')
      .replace(/<<set \$(date|time) to "[^"]*">>/g, '')
      .replace(/Object\.assign\(State\.variables, setup\.newGame\(\)\)/g, '')
      // The Archive of outcomes (Phase 16) is a dialog that reads no story state
      // (tests/gallery.test.mjs checks its code).
      .replace(/<<run setup\.openGallery\(\)>>/g, '');
    assert.doesNotMatch(text, /\$\w|State\.variables|setup\.|_(?!s\b)\w+\.includes/, `${name} reads state directly`);
  }
});

test('answers are recorded and validated, and nothing else changes', () => {
  const v = setup.newGame();
  for (const a of setup.SCAPEGOAT_ANSWERS) { setup.answerInvestigator(v, a); assert.equal(v.flags.scapegoatAnswer, a); }
  assert.throws(() => setup.answerInvestigator(v, 'lie'));
});

// ---- The file: only what the player actually did ----
test('the investigator\'s file holds only records of what Volkov did', () => {
  const plain = q(decide(friday({ held: 'none' }), 'comply'));
  for (const re of [/restricted register/, /pocket notebook/, /record of destruction/, /memorandum/, /typed report, unsigned/, /newspaper cutting/, /service gate/])
    assert.doesNotMatch(plain, re, `invented record ${re}`);
  assert.match(plain, /A staff list of the General Department/);
  assert.match(plain, /makes a shape/);
  const rich = friday({ extra: (v) => {
    Object.assign(v.flags, { signedForPacket: true, rudinSigned: true, reportedBelova: true, showedMarkova: true, markovaContact: true });
    v.trust.rudin = -1;
  } });
  const t = q(decide(rich, 'disclosed'));
  for (const re of [/A page from the restricted register: 19 August/, /signed by Rudin/, /in Rudin's hand: your name/, /reported a telephone call from instructor Belova/,
    /Chistye Prudy, 20 August/, /newspaper cutting/, /A list from Entrance 5/]) assert.match(t, re);
  const signed = decide(friday({ held: 'none' }), 'comply'); signed.flags.signedAct = true;
  assert.match(q(signed), /Two signatures\. One of them is yours/);
  const gate = friday({ extra: (v) => { v.pulls.survival = 3; } });
  assert.equal(setup.decideFinal(gate, 'gate'), true);
  gate.exposure = 5;
  assert.match(q(gate), /the service gate on the lane/);
  assert.doesNotMatch(q(gate), /Entrance 5/);
});

test('Rudin\'s notebook remembers the legal question and the lie, only if he turned on Volkov', () => {
  const blames = friday({ extra: (v) => { v.flags.a1Brief = 'questioned'; v.flags.liedToRudin = true; v.trust.rudin = -1; } });
  const t = q(decide(blames, 'kept'));
  assert.match(t, /on what legal basis/);
  assert.match(t, /never seen the packet/);
  const loyal = friday({ extra: (v) => { v.flags.a1Brief = 'questioned'; v.flags.liedToRudin = true; v.trust.rudin = 0; } });
  assert.doesNotMatch(q(decide(loyal, 'kept')), /legal basis|never seen the packet/);
});

// ---- Route-specific consequences ----
test('Survivor-oriented: keeping the original or a copy, and Sergei', () => {
  const o = decide(friday({ extra: (v) => { v.flags.aideContact = true; } }), 'kept');
  assert.match(q(o), /you have kept it at home for three weeks/);
  assert.match(q(o), /telephoned on your behalf/);
  assert.match(epi(o), /took Packet 7\/С from your safe in October/);
  assert.match(epi(o), /Sergei telephoned for you once/);
  const c = decide(friday({ held: 'copy' }), 'kept');
  assert.match(q(c), /Either you are a witness to this paper, or you are its author/);
  assert.match(epi(c), /Because it is in your typing/);
});

test('Witness-oriented: the source exposed, with or without Markova\'s protection', () => {
  const named = decide(friday({ extra: (v) => { v.flags.markovaContact = true; v.trust.markova = 1; } }), 'disclosed');
  assert.match(q(named), /We are grateful to the press/);
  assert.match(q(named), /ask the referent who had it/);
  assert.match(epi(named), /Lena Markova printed your name/);
  assert.match(epi(named), /It also proves who carried it out of the building/);
  const kept = decide(friday({ held: 'copy', extra: (v) => { v.flags.markovaContact = true; v.trust.markova = 2; v.flags.signedForPacket = true; } }), 'disclosed');
  assert.match(q(kept), /a forgery, typed by a referent with a grievance/);
  assert.match(epi(kept), /never printed your name/);
  assert.match(epi(kept), /the only person who can say otherwise is you/);
});

test('Loyalist-oriented: signatures, obedience and destruction', () => {
  const s = decide(friday({ held: 'none' }), 'comply'); s.flags.signedAct = true;
  assert.match(q(s), /You understand what that looks like from this side of the desk/);
  assert.match(epi(s, /instructed/), /what everyone tells him/);
  assert.match(epi(s), /The record of its destruction does, with your signature as witness/);
  const sur = friday({ held: 'none' }); setup.movePacket(sur, 'original', 'surrendered'); sur.flags.route = 'loyalist';
  decide(sur, 'comply');
  assert.match(q(sur), /Your superior says he destroyed it/);
  assert.match(epi(sur), /very little about the man who received it/);
});

test('mixed motives: the file cannot decide what kind of man he is', () => {
  const m = decide(friday({ extra: (v) => { v.pulls = { loyalty: 2, reform: 3, survival: 3 }; } }), 'kept');
  assert.match(q(m), /Your file says different things about you on different pages/);
  assert.match(epi(m), /which of the men in your file you were/);
  const r = decide(friday({ extra: (v) => { v.pulls = { loyalty: 0, reform: 5, survival: 1 }; } }), 'kept');
  assert.match(epi(r), /Some of them now know your name instead/);
});

// ---- Characters ----
test('Rudin protects himself, tries to help, or says as little as possible', () => {
  const b = decide(friday({ extra: (v) => { v.trust.rudin = -2; } }), 'kept');
  assert.match(epi(b), /His notebook did most of his talking for him/);
  const t = decide(friday({ held: 'none', extra: (v) => { v.trust.rudin = 2; v.exposure = 6; } }), 'comply');
  assert.match(epi(t), /a conscientious man who did as he was told/);
  const n = decide(friday(), 'kept');
  assert.match(epi(n), /initialled a hundred papers a day/);
});

test('Zaitsev, Belova and Markova help only as far as they can', () => {
  const z = decide(friday({ extra: (v) => { v.trust.zaitsev = 1; v.flags.promisedZaitsev = true; } }), 'kept');
  assert.match(epi(z), /registered on 14 August, five days before you ever saw it/);
  assert.match(epi(z, /everything/), /Zaitsev's name is in it\. You had promised him/);
  assert.match(epi(z, /everything/), /although you had put his name in your account/);
  const zr = decide(friday({ extra: (v) => { v.flags.markovaContact = true; v.flags.gaveRegister = true; } }), 'disclosed');
  assert.match(epi(zr), /because you had sent a journalist to it/);
  const zs = decide(friday({ held: 'none' }), 'comply');
  assert.match(epi(zs), /Zaitsev has retired/);
  const bs = decide(friday({ extra: (v) => { v.flags.toldBelova = true; v.trust.belova = 2; } }), 'kept');
  assert.match(epi(bs), /It shows that you did not hide what you knew\. It also shows that you knew/);
  const bb = decide(friday({ extra: (v) => { v.flags.reportedBelova = true; } }), 'kept');
  assert.match(epi(bb), /Irina has seen the memorandum about her/);
  assert.match(epi(decide(friday(), 'kept')), /sent word through a colleague that she was sorry/);
  const mn = decide(friday({ extra: (v) => { v.flags.markovaContact = true; } }), 'kept');
  assert.match(epi(mn), /she still had no document/);
});

test('Sergei: a promise kept, a promise broken, a refusal', () => {
  const broken = decide(friday({ held: 'none', extra: (v) => { v.flags.aideContact = true; } }), 'comply');
  assert.match(epi(broken), /You never did\. His people keep their own list/);
  const refused = decide(friday({ extra: (v) => { v.flags.aideRefused = true; } }), 'kept');
  assert.match(epi(refused), /In August, that was the point/);
});

// ---- The epilogue ----
test('Epilogue_Scapegoat: each answer, no conviction, no numbers, cited history', () => {
  const v = decide(friday(), 'kept');
  assert.match(epi(v, /everything/), /It took four hours/);
  assert.match(epi(v, /Answer what he asks/), /The file has stayed thin/);
  assert.match(epi(v, /instructed/), /what everyone tells him/);
  assert.match(epi(v, /Why am I/), /it was not his to answer/);
  const t = epi(v);
  assert.match(t, /You have not been charged with anything\. Nobody has told you that you will not be/);
  assert.doesNotMatch(t, /\b(convicted|sentenced|prison|imprison|arrested)\b/i);
  assert.match(t, /Of the men who drafted the measures for “Day X” you have heard nothing/);
  for (const name of [Q, E]) {
    const text = sim.passages.get(name).text;
    for (const n of text.matchAll(/<<note "([^"]+)">>/g)) assert.ok(setup.notes[n[1]], n[1]);
    for (const n of text.matchAll(/<<ru "([^"]+)"/g)) assert.ok(setup.glossary[n[1]], n[1]);
  }
});

test('new Russian terms are in the glossary and used', () => {
  for (const id of ['sledovatel', 'protokol']) {
    assert.ok(setup.glossary[id]);
    assert.match(sim.passages.get(Q).text, new RegExp(`<<ru "${id}"`));
  }
});
