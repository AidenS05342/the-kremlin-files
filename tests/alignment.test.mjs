// Unit tests for political alignment and character relationships
// (src/scripts/logic/alignment.js and their effects in endings.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSetup } from './helpers/load-setup.mjs';

const setup = loadSetup();
const plain = (x) => JSON.parse(JSON.stringify(x));

/** A game at Rudin's order in Act III holding the original packet. */
function atOrder(extra = () => {}) {
  const v = setup.newGame();
  v.act = 'act3';
  setup.setDoc(v, 'd4', 'seen');
  setup.movePacket(v, 'original', 'concealed');
  extra(v);
  return v;
}

test('leaning: clear, torn, or undecided; never a number in the Notebook', () => {
  const v = setup.newGame();
  assert.equal(setup.leaning(v).main, null);
  v.pulls.reform = 3; v.pulls.survival = 1;
  assert.deepEqual(plain(setup.leaning(v)), { main: 'reform', second: 'survival', torn: false });
  v.pulls.survival = 3;
  assert.equal(setup.leaning(v).torn, true);
  assert.equal(setup.leaningKey(v), 'torn');
  assert.match(setup.stateOfMind(v), /ought to be done/);
  assert.doesNotMatch(setup.stateOfMind(v), /\d/);
});

test('several motivations can be committed at once', () => {
  const v = setup.newGame();
  v.pulls = { loyalty: 3, reform: 3, survival: 4 };
  assert.ok(['loyalty', 'reform', 'survival'].every((k) => setup.committed(v, k)));
  const o = setup.alignmentOptions(atOrder((w) => { w.pulls = { loyalty: 3, reform: 3, survival: 3 }; }));
  assert.deepEqual(plain(o), { handToRudin: true, askWhoWrote: true, serviceGate: true });
});

test('the Notebook describes people in words, from Act I on', () => {
  const v = setup.newGame();
  assert.deepEqual(plain(setup.peopleNotes(v)), [], 'nobody is described in the Prologue');
  v.act = 'act1';
  v.trust.rudin = 2; v.trust.belova = -2;
  const notes = setup.peopleNotes(v);
  assert.equal(notes.length, 3);
  assert.equal(notes[0], setup.relationTexts.rudin.warm);
  assert.equal(notes[1], setup.relationTexts.belova.hostile);
  v.flags.markovaRefused = true;
  assert.equal(setup.peopleNotes(v)[3], setup.relationTexts.markova.refused);
  for (const line of setup.peopleNotes(v)) assert.doesNotMatch(line, /\d/);
  for (const [who, levels] of Object.entries(setup.relationTexts)) {
    for (const [lvl, text] of Object.entries(levels)) assert.ok(text.length > 15, `${who}.${lvl}`);
  }
});

test('Packet 7/С: Zaitsev, Rudin and signing for it are separate ways in', () => {
  const v = setup.newGame(); v.act = 'act1';
  assert.deepEqual(plain(setup.packetAccess(v)), { zaitsev: false, rudin: false, sign: true });
  v.trust.zaitsev = 1; v.trust.rudin = 2;
  assert.deepEqual(plain(setup.packetAccess(v)), { zaitsev: true, rudin: true, sign: true });
  setup.takePacketWithRudin(v);
  assert.ok(v.tray.includes('d4') && v.exposure === 0);
  assert.deepEqual(plain(setup.packetAccess(v)), { zaitsev: false, rudin: false, sign: false }, 'nothing more once it is in the tray');
  const w = setup.newGame(); w.act = 'act1';
  setup.signForPacket(w);
  assert.ok(w.tray.includes('d4'));
  assert.equal(w.exposure, 1, 'his name goes into the restricted register');
});

test('Belova can reconnect Volkov with Markova only if she trusts him a great deal', () => {
  const v = setup.newGame();
  v.flags.markovaRefused = true;
  v.trust.belova = 1;
  assert.equal(setup.routeOptions(v).press, 'contactRefused');
  v.trust.belova = 2;
  assert.equal(setup.routeOptions(v).press, null);
  setup.movePacket(v, 'original', 'concealed');
  setup.decideRoute(v, 'press');
  assert.ok(v.flags.markovaContact && v.flags.markovaViaBelova);
  assert.equal(v.trust.markova, 0, 'Markova agrees for Irina\'s sake, not because she trusts him');
  // In Act III the reconnection is not available on its own.
  const w = atOrder((x) => { x.flags.markovaRefused = true; x.trust.belova = 3; });
  assert.equal(setup.finalOptions(w).disclosed, 'contactRefused');
});

test('Zaitsev\'s key: retrieving a filed packet leaves no trace if he trusts Volkov', () => {
  const v = setup.newGame(); setup.movePacket(v, 'original', 'registry');
  setup.decideRoute(v, 'insurance');
  assert.equal(v.exposure, 1);
  const w = setup.newGame(); setup.movePacket(w, 'original', 'registry'); w.trust.zaitsev = 2;
  setup.decideRoute(w, 'insurance');
  assert.equal(w.exposure, 0);
});

test('Rudin protects the obedient if he trusts Volkov, and names the defiant if he does not', () => {
  const p = atOrder((v) => { v.trust.rudin = 2; v.exposure = 3; });
  setup.decideFinal(p, 'comply');
  assert.equal(p.exposure, 2);
  assert.ok(p.flags.rudinProtected);
  const k = atOrder((v) => { v.trust.rudin = 2; v.exposure = 3; });
  setup.decideFinal(k, 'kept');
  assert.equal(k.exposure, 4, 'protection is for those who comply');
  const n = atOrder((v) => { v.trust.rudin = -1; v.exposure = 3; });
  setup.decideFinal(n, 'kept');
  assert.equal(n.exposure, 5);
  assert.ok(n.flags.rudinNamedYou);
  assert.equal(setup.resolveEnding(n), 'scapegoat');
  const c = atOrder((v) => { v.trust.rudin = -1; v.exposure = 3; });
  setup.decideFinal(c, 'comply');
  assert.equal(c.exposure, 3, 'a distrusted man who complies is not named');
});

test('Markova protects her source only if she trusts Volkov', () => {
  const t = atOrder((v) => { v.flags.markovaContact = true; v.trust.markova = 2; v.exposure = 4; });
  setup.decideFinal(t, 'disclosed');
  assert.equal(t.exposure, 4);
  assert.equal(setup.resolveEnding(t), 'witness');
  assert.ok(setup.witnessCircumstances(t).includes('sourceProtected'));
  const w = atOrder((v) => { v.flags.markovaContact = true; v.trust.markova = 1; v.exposure = 4; });
  setup.decideFinal(w, 'disclosed');
  assert.equal(setup.resolveEnding(w), 'scapegoat');
});

test('loyalty opportunity: carrying the packet to Rudin is a Loyalist decision', () => {
  const v = atOrder((x) => { x.pulls.loyalty = 3; x.trust.rudin = 1; x.exposure = 2; });
  assert.equal(setup.decideFinal(v, 'surrender'), true);
  assert.equal(v.flags.finalDecision, 'surrendered');
  assert.equal(setup.packet(v).original, 'surrendered');
  assert.equal(v.trust.rudin, 2);
  assert.equal(v.exposure, 1, 'Rudin, now trusting him, keeps his name off the list');
  assert.equal(setup.resolveEnding(v), 'loyalist');
  assert.ok(setup.loyalistCircumstances(v).includes('handedPersonally'));
  const no = atOrder((x) => { x.pulls.loyalty = 2; });
  assert.equal(setup.decideFinal(no, 'surrender'), false, 'not open without a strong loyalty');
});

test('survival opportunity: the service gate avoids the door, not Rudin', () => {
  const v = atOrder((x) => { x.pulls.survival = 3; x.exposure = 4; });
  assert.equal(setup.decideFinal(v, 'gate'), true);
  assert.equal(v.flags.finalDecision, 'kept');
  assert.equal(v.exposure, 4);
  assert.equal(setup.resolveEnding(v), 'survivor');
  const n = atOrder((x) => { x.pulls.survival = 3; x.exposure = 4; x.trust.rudin = -2; });
  setup.decideFinal(n, 'gate');
  assert.equal(setup.resolveEnding(n), 'scapegoat');
  const no = atOrder((x) => { x.pulls.survival = 2; });
  assert.equal(setup.decideFinal(no, 'gate'), false);
});

test('reform opportunity: asking who wrote the list costs exposure only with a hostile Rudin', () => {
  const v = atOrder((x) => { x.pulls.reform = 3; });
  setup.askWhoWrote(v);
  assert.equal(v.exposure, 0);
  assert.equal(setup.alignmentOptions(v).askWhoWrote, false, 'asked once');
  const h = atOrder((x) => { x.pulls.reform = 3; x.trust.rudin = -1; });
  setup.askWhoWrote(h);
  assert.equal(h.exposure, 1);
});

test('alignment never overrides a valid final decision', () => {
  for (const pulls of [{ loyalty: 9, reform: 0, survival: 0 }, { loyalty: 0, reform: 9, survival: 0 }, { loyalty: 0, reform: 0, survival: 9 }]) {
    const k = atOrder((x) => { x.pulls = { ...pulls }; });
    setup.decideFinal(k, 'kept');
    assert.equal(setup.resolveEnding(k), 'survivor');
    const c = atOrder((x) => { x.pulls = { ...pulls }; });
    setup.decideFinal(c, 'comply');
    assert.equal(setup.resolveEnding(c), 'loyalist');
    const d = atOrder((x) => { x.pulls = { ...pulls }; x.flags.markovaContact = true; });
    setup.decideFinal(d, 'disclosed');
    assert.equal(setup.resolveEnding(d), 'witness');
  }
});

test('saves from before Phase 4 need no new variables', () => {
  assert.deepEqual(Object.keys(setup.newGame()).sort(),
    ['act', 'clues', 'date', 'docs', 'exposure', 'flags', 'glossary', 'kept', 'notesSeen', 'phone', 'pulls', 'returnTo', 'time', 'tray', 'trust']);
  // A Phase 3 save at the archive: old packet fields only, no Phase 4 flags.
  const old = { ...setup.newGame(), act: 'act2' };
  old.docs.d4 = { seen: true, held: true, copied: false, destroyed: false, handed: false };
  old.kept.push('d4');
  assert.equal(setup.packetHeld(old), 'original');
  assert.ok(setup.peopleNotes(old).length === 3);
  assert.equal(setup.routeOptions(old).press, 'noContact');
});
