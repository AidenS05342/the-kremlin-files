// Path simulation for a less attentive, less cooperative player: marks no key
// phrases and never opens the registry terminal. A logic simulation, not a
// browser playthrough (see tests/helpers/simulate.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSimulator } from './helpers/simulate.mjs';

const sim = createSimulator({ marksClues: false, terminal: 'never' });
const { setup } = sim;
const [first, v0] = sim.newGame();
const result = sim.explore(first, v0);
const ends = result.endings;

test('without clues or the terminal, no state is cut off from every ending', () => {
  assert.deepEqual(result.stuck.slice(0, 5).map((s) => `${s.passage}: ${s.path.slice(-3).join(' / ')}`), []);
});

test('without clues or the terminal, all four endings remain reachable', () => {
  assert.deepEqual([...new Set(ends.map((e) => e.passage))].sort(), Object.values(setup.ENDINGS).sort());
  assert.ok(ends.every((e) => e.v.clues.length === 0));
});

test('Packet 7/С is still reached: through Zaitsev, Rudin, or Volkov\'s own signature', () => {
  const how = new Set(ends.map((e) => (e.v.flags.zaitsevPulled ? 'zaitsev' : e.v.flags.rudinSigned ? 'rudin' : e.v.flags.signedForPacket ? 'signed' : 'other')));
  assert.deepEqual([...how].sort(), ['rudin', 'signed', 'zaitsev']);
});

test('a player whom nobody trusts can still finish the story', () => {
  const alone = ends.filter((e) => e.v.trust.zaitsev <= 0 && e.v.trust.rudin <= 0 && e.v.trust.belova <= 0);
  assert.ok(alone.length > 0);
  assert.ok(alone.every((e) => e.v.flags.signedForPacket), 'with no one to help, he signs for it himself');
  assert.ok(alone.some((e) => e.passage !== 'Scapegoat_Questioning'), 'and can still avoid the Scapegoat');
});

test('without clues or the terminal, the Witness can still be reached by either contact', () => {
  const w = ends.filter((e) => e.passage === 'Epilogue_Witness');
  assert.ok(w.some((e) => e.v.flags.markovaViaBelova) && w.some((e) => !e.v.flags.markovaViaBelova));
});

test('without clues or the terminal, the Loyalist is reached by surrender and by shredding', () => {
  const l = ends.filter((e) => e.passage === 'Epilogue_Loyalist');
  assert.ok(l.some((e) => e.v.flags.finalDecision === 'surrendered') && l.some((e) => e.v.flags.finalDecision === 'destroyed'));
});

test('without clues or the terminal, every reachable Scapegoat variation plays through to the epilogue', () => {
  const variants = new Map();
  for (const e of ends.filter((x) => x.passage === setup.ENDINGS.scapegoat)) variants.set(setup.scapegoatCircumstances(e.v).join('|'), e.v);
  assert.ok(variants.size > 50);
  for (const v of variants.values()) {
    const live = structuredClone(v);
    const { choices } = sim.view(setup.ENDINGS.scapegoat, live);
    assert.equal(choices.length, 4);
    for (const c of choices) {
      const [name, w] = sim.take(c, structuredClone(live));
      assert.equal(name, 'Epilogue_Scapegoat');
      assert.doesNotMatch(sim.render(name, w), /undefined|NaN/);
    }
  }
});
