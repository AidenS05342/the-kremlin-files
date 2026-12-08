// The archive of outcomes (Phase 16): what is shown before and after an ending is reached,
// when an ending is documented, persistence apart from saves, unavailable storage, and
// isolation from the story and the training exercise. The browser code
// (src/scripts/ui/gallery.js) runs here against stand-ins for localStorage, the Dialog
// and SugarCube's passage events; real end-of-story states come from replaying one path
// to each ending through the path simulator (tests/fixtures/ending-paths.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createSimulator } from './helpers/simulate.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sim = createSimulator({ marksClues: false, terminal: 'never' });
const { setup, passages } = sim;
const PATHS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/ending-paths.json'), 'utf8'));
const NAMES = /Survivor|Witness|Loyalist|Scapegoat/;

/** Replay a fixture path; returns the final passage and state. */
function play(steps) {
  let [name, v] = sim.newGame();
  for (const [label, target] of steps) {
    const live = structuredClone(v); // choices are taken from the state after the passage ran, as in the simulator
    const c = sim.view(name, live).choices.find((x) => x.label === label);
    assert.ok(c, `choice "${label}" at ${name}`);
    [name, v] = sim.take(c, live);
    assert.equal(name, target);
  }
  return [name, v];
}
const ends = {};
for (const [end, steps] of Object.entries(PATHS)) if (end[0] !== '_') ends[end] = play(steps)[1];
// The Scapegoat is documented at its epilogue, after the questioning.
const [scapeEpilogue, scapeV] = (() => {
  const v = structuredClone(ends.Scapegoat_Questioning);
  const c = sim.view('Scapegoat_Questioning', v).choices[1];
  return sim.take(c, v);
})();

/** Load the browser code with a given localStorage (a Map, or 'blocked'). */
function page(storage = new Map()) {
  const handlers = {};
  const dialog = { html: '', open: false };
  const local = storage === 'blocked'
    ? { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }
    : { getItem: (k) => (storage.has(k) ? storage.get(k) : null), setItem: (k, v) => { storage.set(k, String(v)); } };
  const State = { variables: setup.newGame() };
  const ctx = vm.createContext({
    setup, State, window: { localStorage: local },
    Dialog: { setup() { dialog.html = ''; }, append(h) { dialog.html += h; }, open() { dialog.open = true; } },
    $: (t) => ({ on: (ev, fn) => { (handlers[ev] ||= []).push(fn); } }), document: {},
  });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/scripts/ui/gallery.js'), 'utf8'), ctx);
  return {
    storage, dialog, State,
    show(title, v) { State.variables = v; for (const h of handlers[':passagedisplay'] || []) h({ passage: { title } }); },
    open() { setup.openGallery(); return dialog.html; },
  };
}

test('the four outcomes match the four endings and their completed screens', () => {
  assert.deepEqual([...setup.OUTCOMES.map((o) => o.key)], [...Object.keys(setup.ENDINGS)]);
  for (const o of setup.OUTCOMES) {
    const p = passages.get(o.passage);
    assert.ok(p && p.tags.includes('ending'), o.passage);
    assert.match(p.text, /<<link "Archive of outcomes">><<run setup\.openGallery\(\)>><<\/link>>/, `${o.passage} links to the archive`);
    assert.doesNotMatch(o.summary + o.concept, /\d|threshold|exposure|choose|choice|if you/i, `${o.key}: no requirements or numbers`);
  }
  assert.equal(setup.outcomeForPassage('Scapegoat_Questioning'), null, 'the Scapegoat is documented after the questioning');
  assert.match(passages.get('Start').text, /<<link "Archive of outcomes">><<run setup\.openGallery\(\)>><<\/link>>/);
});

test('initially every file is sealed, and nothing about an ending shows', () => {
  const html = setup.galleryHTML([], true);
  assert.match(html, /0 of 4 outcomes documented/);
  assert.equal((html.match(/archive-file--sealed/g) || []).length, 4);
  assert.doesNotMatch(html, NAMES);
  for (const o of setup.OUTCOMES) {
    assert.ok(!html.includes(o.summary) && !html.includes(o.concept), `${o.key} hidden`);
  }
  assert.doesNotMatch(html, /not keeping records/);
  // Nor on the title screen or in How to play.
  assert.doesNotMatch(passages.get('Start').text, NAMES);
  assert.doesNotMatch(passages.get('HowToPlay').text, NAMES);
});

test('a documented file shows its title, a short description and a mark of completion, and no other file opens', () => {
  const html = setup.galleryHTML(['witness'], true);
  assert.match(html, /1 of 4 outcomes documented/);
  assert.match(html, /The Witness/);
  assert.match(html, /documented ✓/);
  assert.match(html, /Дело закрыто/);
  for (const name of ['The Survivor', 'The Loyalist', 'The Scapegoat']) assert.ok(!html.includes(name), name);
  assert.equal((html.match(/archive-file--sealed/g) || []).length, 3);
  assert.doesNotMatch(setup.galleryHTML(['<script>', 'witness', 'witness'], true), /<script>|2 of 4/, 'unknown and repeated keys are ignored');
});

test('an ending is documented only on its completed screen, when the game resolves to it', () => {
  const end = { Epilogue_Survivor: 'survivor', Epilogue_Witness: 'witness', Epilogue_Loyalist: 'loyalist' };
  for (const [passage, key] of Object.entries(end)) {
    assert.equal(setup.outcomeToRecord(passage, ends[passage]), key, passage);
  }
  assert.equal(scapeEpilogue, 'Epilogue_Scapegoat');
  assert.equal(setup.outcomeToRecord('Epilogue_Scapegoat', scapeV), 'scapegoat');
  assert.equal(setup.outcomeToRecord('Scapegoat_Questioning', ends.Scapegoat_Questioning), null, 'not during the questioning');
  // A screen that does not match the state, the invalid-state page, the training, and
  // ordinary passages are never documented.
  assert.equal(setup.outcomeToRecord('Epilogue_Witness', ends.Epilogue_Survivor), null);
  assert.equal(setup.outcomeToRecord('Ending_Unresolved', ends.Epilogue_Survivor), null);
  assert.equal(setup.outcomeToRecord('Epilogue_Survivor', setup.newGame()), null, 'an unfinished game resolves to nothing');
  const training = { ...structuredClone(ends.Epilogue_Survivor), tutorial: { lesson: 1 } };
  assert.equal(setup.outcomeToRecord('Epilogue_Survivor', training), null, 'never from the training state');
  assert.equal(setup.outcomeToRecord('A3_Exit', ends.Epilogue_Survivor), null);
});

test('reaching endings fills the archive one file at a time, and it persists apart from saves', () => {
  const storage = new Map();
  const p1 = page(storage);
  assert.match(p1.open(), /0 of 4/);
  p1.show('Epilogue_Loyalist', ends.Epilogue_Loyalist);
  assert.deepEqual(JSON.parse(storage.get('kremlin-files.endings')), ['loyalist']);
  p1.show('Epilogue_Loyalist', ends.Epilogue_Loyalist); // seen again: still once
  p1.show('Scapegoat_Questioning', ends.Scapegoat_Questioning);
  assert.deepEqual(JSON.parse(storage.get('kremlin-files.endings')), ['loyalist']);
  // A new game, loading an older save, the title screen: none of these touch the archive.
  p1.show('Briefing', setup.newGame());
  p1.show('P_Desk', setup.newGame());
  p1.show('Start', setup.newGame());
  assert.match(p1.open(), /1 of 4[^]*The Loyalist/);
  // A reload: a new page with the same browser storage.
  const p2 = page(storage);
  assert.match(p2.open(), /1 of 4/);
  p2.show('Epilogue_Survivor', ends.Epilogue_Survivor);
  p2.show('Epilogue_Witness', ends.Epilogue_Witness);
  p2.show('Epilogue_Scapegoat', scapeV);
  const all = p2.open();
  assert.match(all, /4 of 4 outcomes documented/);
  assert.equal((all.match(/archive-file--open/g) || []).length, 4);
  assert.deepEqual(JSON.parse(storage.get('kremlin-files.endings')), ['survivor', 'witness', 'loyalist', 'scapegoat']);
  // Kept apart from SugarCube's saves and from the story variables.
  assert.ok(![...storage.keys()].some((k) => k !== 'kremlin-files.endings'));
  assert.ok(!('endings' in setup.newGame()) && !('gallery' in setup.newGame()));
});

test('the training exercise never documents an ending', () => {
  const storage = new Map();
  const p = page(storage);
  for (const t of ['Tut_Welcome', 'Tut_L1', 'Tut_Doc', 'Tut_L3', 'Tut_Terminal', 'Tut_L4', 'Tut_Call', 'Tut_L5', 'Tut_L6', 'Tut_Done']) {
    p.show(t, setup.trainingState('title', 'Start'));
  }
  p.show('Epilogue_Survivor', { ...structuredClone(ends.Epilogue_Survivor), tutorial: { lesson: 6 } });
  assert.equal(storage.size, 0);
  const tut = [...passages.values()].filter((x) => x.tags.includes('tutorial')).map((x) => x.text).join('\n');
  assert.doesNotMatch(tut, /openGallery|galleryRecord/);
});

test('unavailable or damaged storage: no error, a warning, and the archive works for the page', () => {
  const p = page('blocked');
  assert.doesNotThrow(() => p.show('Epilogue_Witness', ends.Epilogue_Witness));
  const html = p.open();
  assert.match(html, /not keeping records/);
  assert.match(html, /1 of 4[^]*The Witness/);
  const damaged = new Map([['kremlin-files.endings', '{not json']]);
  assert.match(page(damaged).open(), /0 of 4/);
  const odd = new Map([['kremlin-files.endings', JSON.stringify({ survivor: true })]]);
  assert.match(page(odd).open(), /0 of 4/);
});

test('narrative isolation: the archive writes no story variable and no passage reads it', () => {
  for (const f of ['src/scripts/logic/outcomes.js', 'src/scripts/ui/gallery.js']) {
    const js = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.doesNotMatch(js, /State\.variables\.\w+\s*=[^=]|\bv\.\w+(\.\w+)*\s*=[^=]|Engine\.|Save\./, `${f} writes no story state, navigates nowhere, saves nothing`);
  }
  const users = [...passages.values()].filter((p) => /setup\.(openGallery|galleryFound|galleryRecord|OUTCOMES|outcome)/.test(p.text)).map((p) => p.name).sort();
  assert.deepEqual(users, ['Epilogue_Loyalist', 'Epilogue_Scapegoat', 'Epilogue_Survivor', 'Epilogue_Witness', 'Start']);
  const logic = fs.readdirSync(path.join(ROOT, 'src/scripts/logic')).filter((f) => f !== 'outcomes.js')
    .map((f) => fs.readFileSync(path.join(ROOT, 'src/scripts/logic', f), 'utf8')).join('\n');
  assert.doesNotMatch(logic, /OUTCOMES|gallery|kremlin-files\.endings/, 'no rule reads the archive');
});
