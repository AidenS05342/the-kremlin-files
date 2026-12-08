// Unit tests for Packet 7/С's state, the major decisions and ending resolution
// (src/scripts/logic/endings.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSetup } from './helpers/load-setup.mjs';

const setup = loadSetup();
const plain = (x) => JSON.parse(JSON.stringify(x));

/** A game at the end of Act I with the packet in the tray. */
function actOne() {
  const v = setup.newGame();
  v.tray.push('d3', 'd4');
  setup.setDoc(v, 'd4', 'seen');
  return v;
}

test('packet state is derived from saves made before Phase 3', () => {
  const v = setup.newGame();
  assert.deepEqual(plain(setup.packet(v)), { original: 'registry', copy: 'none' });
  v.tray.push('d4');
  assert.equal(setup.packet(v).original, 'tray');
  // Old "Lock it in your desk drawer": held + kept.
  const w = setup.newGame();
  setup.setDoc(w, 'd4', 'held'); w.kept.push('d4');
  assert.deepEqual(plain(setup.packet(w)), { original: 'concealed', copy: 'none' });
  // Old carbon copy: copied + kept, original not held.
  const c = setup.newGame();
  setup.setDoc(c, 'd4', 'copied'); c.kept.push('d4');
  assert.deepEqual(plain(setup.packet(c)), { original: 'registry', copy: 'concealed' });
  assert.equal(setup.packetHeld(c), 'copy');
});

test('movePacket keeps the in-tray, the desk drawer and the older fields in step', () => {
  const v = actOne();
  setup.movePacket(v, 'original', 'concealed');
  assert.ok(!v.tray.includes('d4') && v.kept.includes('d4') && v.docs.d4.held);
  setup.movePacket(v, 'original', 'surrendered');
  assert.ok(!v.kept.includes('d4') && !v.docs.d4.held);
  assert.throws(() => setup.movePacket(v, 'original', 'lost'));
  assert.throws(() => setup.movePacket(v, 'copy', 'tray'));
});

test('Act I filing decision: filed, kept, or carbon copy', () => {
  const f = actOne(); setup.decideFiling(f, 'filed');
  assert.deepEqual(plain(setup.packet(f)), { original: 'registry', copy: 'none' });
  assert.equal(setup.packetHeld(f), 'none');
  const k = actOne(); setup.decideFiling(k, 'kept');
  assert.equal(setup.packetHeld(k), 'original');
  const c = actOne(); setup.decideFiling(c, 'copied');
  assert.deepEqual(plain(setup.packet(c)), { original: 'registry', copy: 'concealed' });
  assert.equal(setup.packetHeld(c), 'copy');
  assert.equal(c.exposure, 1);
  assert.equal(c.flags.a1Decision, 'copied');
  assert.ok(c.kept.includes('d4') && !c.tray.includes('d4'));
});

test('the terminal does not issue Packet 7/С again once it has been dealt with', () => {
  const v = actOne();
  v.clues.push('packet-7s', 'reg-date-14');
  v.act = 'act1';
  assert.equal(setup.searchRegistry('7/С', v).docId, 'd4');
  setup.decideFiling(v, 'filed');
  const again = setup.searchRegistry('7/С', v);
  assert.equal(again.status, 'found');
  assert.equal(again.docId, undefined);
  assert.ok(again.lines.some((l) => l.includes('not issued again')));
  assert.ok(!again.lines.some((l) => l.includes('ВЫДАНА')));
});

test('Act II: the press route needs a contact, with an in-world reason', () => {
  const v = actOne(); setup.decideFiling(v, 'kept');
  assert.equal(setup.routeOptions(v).press, 'noContact');
  v.flags.markovaRefused = true;
  assert.equal(setup.routeOptions(v).press, 'contactRefused');
  const before = plain(v);
  assert.equal(setup.decideRoute(v, 'press'), false);
  assert.deepEqual(plain(v), before, 'a refused choice changes nothing');
  v.flags.markovaContact = true;
  assert.equal(setup.decideRoute(v, 'press'), true);
  assert.equal(v.flags.route, 'witness');
  assert.throws(() => setup.decideRoute(v, 'emigrate'));
});

test('Act II: keeping a filed packet means taking it back out of box twelve', () => {
  const v = actOne(); setup.decideFiling(v, 'filed');
  setup.decideRoute(v, 'insurance');
  assert.equal(setup.packetHeld(v), 'original');
  assert.equal(v.exposure, 1);
  assert.equal(v.flags.route, 'survivor');
});

test('Act II: giving the file to Rudin surrenders the original; the carbon copy is Volkov\'s answer', () => {
  const v = actOne(); setup.decideFiling(v, 'copied');
  setup.decideRoute(v, 'rudin');
  assert.deepEqual(plain(setup.packet(v)), { original: 'surrendered', copy: 'concealed' }, 'Rudin has not asked yet (A2_Rudin)');
  setup.answerRudin(v, 'copy');
  assert.deepEqual(plain(setup.packet(v)), { original: 'surrendered', copy: 'surrendered' });
  assert.equal(setup.packetHeld(v), 'none');
  assert.equal(v.exposure, 2, 'handing over a carbon copy reveals that Volkov made one');
  assert.ok(!v.kept.includes('d4'));
  const w = actOne(); setup.decideFiling(w, 'kept');
  setup.decideRoute(w, 'rudin');
  assert.equal(w.exposure, 0);
});

test('Act III: document possession and contacts decide which final choices are open', () => {
  const surrendered = actOne(); setup.decideFiling(surrendered, 'kept'); setup.decideRoute(surrendered, 'rudin');
  surrendered.flags.markovaContact = true; surrendered.flags.aideContact = true;
  assert.deepEqual(plain(setup.finalOptions(surrendered)),
    { kept: 'evidenceSurrendered', disclosed: 'evidenceSurrendered', comply: null });

  const filed = actOne(); setup.decideFiling(filed, 'filed'); filed.flags.markovaContact = true;
  assert.equal(setup.finalOptions(filed).kept, 'evidenceInRegistry');
  assert.equal(setup.finalOptions(filed).disclosed, 'evidenceInRegistry');

  // Keeping the packet for his own protection needs no buyer (design §8: holding it is enough).
  const own = actOne(); setup.decideFiling(own, 'kept');
  assert.deepEqual(plain(setup.finalOptions(own)), { kept: null, disclosed: 'noContact', comply: null });

  for (const reason of ['evidenceSurrendered', 'evidenceInRegistry', 'noContact', 'contactRefused']) {
    assert.ok(setup.choiceNotes[reason], `no explanation text for ${reason}`);
  }
});

test('Act III: a blocked final decision is rejected and changes nothing', () => {
  const v = actOne(); setup.decideFiling(v, 'filed');
  const before = plain(v);
  assert.equal(setup.decideFinal(v, 'kept'), false);
  assert.equal(setup.decideFinal(v, 'disclosed'), false);
  assert.deepEqual(plain(v), before);
  assert.throws(() => setup.decideFinal(v, 'burn'));
});

test('Act III: keeping a carbon copy; Rudin shreds the original in box twelve', () => {
  const v = actOne(); setup.decideFiling(v, 'copied'); setup.decideRoute(v, 'insurance');
  v.flags.aideContact = true;
  assert.equal(setup.decideFinal(v, 'kept'), true);
  assert.deepEqual(plain(setup.packet(v)), { original: 'destroyed', copy: 'concealed' });
  assert.equal(setup.packetHeld(v), 'copy');
  assert.equal(v.flags.finalDecision, 'kept');
  assert.equal(setup.resolveEnding(v), 'survivor');
  assert.equal(setup.endingPassage(v), 'Epilogue_Survivor');
});

test('Act III: disclosure hands over what Volkov holds', () => {
  const v = actOne(); setup.decideFiling(v, 'kept');
  v.flags.markovaContact = true;
  setup.decideRoute(v, 'press');
  assert.equal(setup.decideFinal(v, 'disclosed'), true);
  assert.deepEqual(plain(setup.packet(v)), { original: 'disclosed', copy: 'none' });
  assert.equal(v.flags.finalDecision, 'disclosed');
  assert.equal(setup.resolveEnding(v), 'witness');
});

test('Act III: complying destroys the packet, or confirms an earlier surrender', () => {
  const d = actOne(); setup.decideFiling(d, 'copied'); setup.decideRoute(d, 'insurance');
  setup.decideFinal(d, 'comply');
  assert.deepEqual(plain(setup.packet(d)), { original: 'destroyed', copy: 'destroyed' });
  assert.equal(d.flags.finalDecision, 'destroyed');
  assert.equal(setup.resolveEnding(d), 'loyalist');
  const s = actOne(); setup.decideFiling(s, 'kept'); setup.decideRoute(s, 'rudin');
  setup.decideFinal(s, 'comply');
  assert.equal(s.flags.finalDecision, 'surrendered');
  assert.equal(setup.resolveEnding(s), 'loyalist');
});

test('resolveEnding: exposure overrides every valid decision', () => {
  const states = {
    kept: (v) => setup.movePacket(v, 'original', 'concealed'),
    disclosed: (v) => { v.flags.markovaContact = true; setup.movePacket(v, 'original', 'disclosed'); },
    destroyed: (v) => setup.movePacket(v, 'original', 'destroyed'),
    surrendered: (v) => setup.movePacket(v, 'original', 'surrendered'),
  };
  for (const [d, arrange] of Object.entries(states)) {
    const v = setup.newGame();
    arrange(v);
    v.flags.finalDecision = d;
    assert.equal(setup.endingProblem(v), null, d);
    assert.notEqual(setup.resolveEnding(v), 'scapegoat', d);
    v.exposure = setup.EXPOSURE_THRESHOLD;
    assert.equal(setup.resolveEnding(v), 'scapegoat', d);
  }
});

test('the Survivor needs the packet, not a buyer', () => {
  const v = actOne(); setup.decideFiling(v, 'kept');
  assert.equal(setup.decideFinal(v, 'kept'), true);
  assert.equal(v.flags.aideContact, undefined);
  assert.equal(setup.resolveEnding(v), 'survivor');
});

test('the Loyalist is a decision, not a fallback: invalid states have no ending', () => {
  const cases = {
    noDecision: () => {},
    unknownDecision: (v) => { v.flags.finalDecision = 'emigrated'; },
    keptNothing: (v) => { v.flags.finalDecision = 'kept'; },
    disclosedWithoutContact: (v) => { v.flags.finalDecision = 'disclosed'; setup.movePacket(v, 'original', 'disclosed'); },
    disclosedNothing: (v) => { v.flags.finalDecision = 'disclosed'; v.flags.markovaContact = true; },
    notDestroyed: (v) => { v.flags.finalDecision = 'destroyed'; setup.movePacket(v, 'original', 'concealed'); },
    notSurrendered: (v) => { v.flags.finalDecision = 'surrendered'; },
  };
  for (const [reason, corrupt] of Object.entries(cases)) {
    const v = setup.newGame();
    corrupt(v);
    v.exposure = setup.EXPOSURE_THRESHOLD; // not even exposure decides an invalid state
    assert.equal(setup.endingProblem(v), reason);
    assert.equal(setup.resolveEnding(v), null, reason);
    assert.equal(setup.endingPassage(v), 'Ending_Unresolved', reason);
  }
});

test('loyalist circumstances reflect earlier relationships and decisions', () => {
  const v = actOne(); setup.decideFiling(v, 'copied');
  v.trust.rudin = 1; v.flags.reportedBelova = true;
  setup.decideRoute(v, 'rudin'); setup.answerRudin(v, 'copy'); setup.decideFinal(v, 'comply');
  assert.deepEqual([...setup.loyalistCircumstances(v)].sort(),
    ['copyExisted', 'copyToRudin', 'indexAlone', 'leaning-loyalty', 'reportedBelova', 'rudinProtected', 'rudinVouches', 'surrenderedEarly']);
});
