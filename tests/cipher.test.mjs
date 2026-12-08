// The coded line in the duty officer's log (Phase 15): discovery, the key, answers and
// normalization, progressive hints, the reward, saves, older saves and narrative isolation.
// Logic-level checks over the real passages; the decoding slip itself was checked in a
// browser (docs/secret-and-archive.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSimulator } from './helpers/simulate.mjs';
import { linksOf } from './helpers/twee.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sim = createSimulator({ marksClues: false, terminal: 'never' });
const { setup, passages } = sim;
const text = (n) => passages.get(n).text;
const { groups, answer, hints } = setup.CIPHER;

/** The words of a numbered point of the circular, as the player sees them. */
function pointWords(n) {
  const para = text('D1_Circular').split('\n').find((l) => l.startsWith(n + '. '));
  return para.slice((n + '. ').length)
    .replace(/<<ru\s+"[^"]+"\s+"([^"]+)">>/g, '$1').replace(/<<[^>]*>>/g, '')
    .replace(/<[^>]+>/g, '').trim().split(/\s+/);
}

test('the key is in the game: each group points at the answer word in the circular', () => {
  const decoded = groups.map(([p, w]) => pointWords(p)[w - 1].toLowerCase().replace(/[^a-z]/g, ''));
  assert.deepEqual(decoded, answer);
  assert.equal(pointWords(1)[4], '(August),', 'the bracketed word the hint warns about');
  // The coded entry shows exactly these groups and names its key in plain English.
  const row = text('D8_DutyLog').match(/<tr class="cipher-row">.*<\/tr>/)[0];
  assert.ok(row.includes(groups.map(([p, w]) => `${p}/${w}`).join(' · ')));
  assert.match(row, /Key: the circular of 09\.08 on summer registration, point\/word/);
  assert.match(text('D8_DutyLog'), /<<decoder>>/);
});

test('discovery: the log reaches every player, and the circular is always on the desk with it', () => {
  // Random walks through the story: whenever Volkov is at A2_Archive (where the log is
  // delivered, on every route), both the log and the circular are in the in-tray.
  let seed = 3;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  let checked = 0;
  for (let w = 0; w < 150; w++) {
    let [name, v] = sim.newGame();
    for (let i = 0; i < 120 && !sim.isEnding(name); i++) {
      const live = structuredClone(v);
      const cs = sim.view(name, live).choices.filter((c) => c.target !== 'Start');
      if (name === 'A2_Archive') { checked++; assert.ok(live.tray.includes('d8') && live.tray.includes('d1'), JSON.stringify(live.tray)); }
      if (!cs.length) break;
      const step = sim.take(cs[rnd(cs.length)], live);
      if (!step) break;
      [name, v] = step;
    }
  }
  assert.ok(checked > 20, `A2_Archive visited ${checked} times`);
  assert.match(text('D8_DutyLog'), /You have the circular in your in-tray/);
});

test('answers: the right reading, with any capitals, punctuation and spacing', () => {
  for (const t of ['incoming telephone registered without exception', 'Incoming, TELEPHONE registered — without exception!',
    '  incoming   telephone registered without exception.  ', 'INCOMING-TELEPHONE-REGISTERED-WITHOUT-EXCEPTION']) {
    assert.equal(setup.cipherCheck(t).ok, true, t);
  }
  for (const t of ['', 'incoming telephone', 'telephone incoming registered without exception', 'incoming telephone registered without exception today',
    'during the leave period august', 'incoming telephone is answered at']) {
    assert.equal(setup.cipherCheck(t).ok, false, t);
  }
});

test('wrong answers get specific feedback by word position, and never the answer', () => {
  const fb = (t) => setup.cipherFeedback(setup.cipherCheck(t));
  assert.match(fb(''), /Type the five words/);
  assert.match(fb('incoming telephone the without exception'), /^Words 1, 2, 4 and 5 are right\. Recount the others\.$/);
  assert.match(fb('incoming x'), /five words; you typed 2\. Word 1 is right/);
  assert.match(fb('a b c d e'), /None of the words is in the right place yet/);
  for (const t of ['', 'x', 'incoming telephone the without exception', 'a b c d e f g']) {
    assert.doesNotMatch(fb(t), /registered|exception|telephone|incoming/, `feedback for "${t}" gives nothing away`);
  }
  assert.match(fb(answer.join(' ')), /^Decoded\./);
});

test('progressive hints: four, from the key to the answer, one at a time', () => {
  assert.equal(hints.length, 4);
  assert.match(hints[0], /circular of 9 August/);
  assert.match(hints[1], /point\/word.*4\/10 means point 4, tenth word/);
  assert.match(hints[1], /\(August\),/);
  assert.match(hints[2], /incoming telephone/);
  assert.ok(!hints.slice(0, 3).some((h) => h.includes(answer.join(' '))), 'only the last hint gives the whole line');
  assert.ok(hints[3].includes(answer.join(' ')), 'the last hint makes sure nobody is stuck');
  const ui = fs.readFileSync(path.join(ROOT, 'src/scripts/ui/decoder.js'), 'utf8');
  assert.match(ui, /st\.hints \+= 1/, 'one hint per press');
  assert.doesNotMatch(ui, /attempt|tries|setTimeout|setInterval/i, 'no attempt limit and no timer');
  assert.match(ui, /role="status" aria-live="polite"/, 'feedback is announced');
  assert.match(ui, /\$\('<label><\/label>'\)\.attr\('for', id\)/, 'the input has a label');
});

test('the reward: the reverse of the sheet, reached only by decoding (or from the Notebook after)', () => {
  const r = passages.get('D8_Reverse');
  assert.ok(r && r.tags.includes('document'));
  assert.match(r.text, /<<returnlink>>/);
  assert.match(r.text, /Fictional document created for this game/);
  assert.match(r.text, /makes no claim about any real instruction/);
  assert.match(r.text, /<<note "old-square-sealed">>/, 'the history is left to the existing, sourced note');
  assert.doesNotMatch(r.text, /<<(set|run|clue|goto)\b|\$\w/, 'reading it changes nothing');
  assert.doesNotMatch(r.text, /Rudin|Belova|Zaitsev|Markova|Yeltsin|Gorbachev|Kryuchkov|Yanayev|Pugo|Yazov/, 'no named callers, fictional or historical');
  const linkers = [...passages.values()].filter((p) => linksOf(p.text).includes('D8_Reverse')).map((p) => p.name);
  assert.deepEqual(linkers, ['Notebook']);
  assert.match(text('Notebook'), /<<if setup\.cipherSolved\(State\.variables\)>>[^]*?\[\[Read the reverse of the sheet\|D8_Reverse\]\]/);
  assert.match(fs.readFileSync(path.join(ROOT, 'src/scripts/ui/decoder.js'), 'utf8'), /Engine\.play\('D8_Reverse'\)/);
  assert.match(text('D8_DutyLog'), /The reference code is invented for the game too/);
});

test('state: created only on first use, saved with the game, absent from older saves', () => {
  const v = setup.newGame();
  assert.ok(!('cipher' in v), 'new games (and saves from before Phase 15) have no puzzle state');
  assert.equal(setup.cipherSolved(v), false);
  assert.equal(setup.cipherSolved(undefined), false);
  setup.cipherState(v).hints = 2;
  assert.deepEqual({ ...v.cipher }, { hints: 2, solved: false });
  v.cipher.solved = true;
  // A save made in the same passage keeps it (Config.saves.onSave → commitStateToSave).
  const save = { state: { history: [{ title: 'D8_DutyLog', variables: setup.newGame() }], index: 0 } };
  setup.commitStateToSave(save, v);
  assert.deepEqual({ ...save.state.history[0].variables.cipher }, { hints: 2, solved: true });
  assert.equal(setup.cipherSolved(JSON.parse(JSON.stringify(save.state.history[0].variables))), true);
});

test('narrative isolation: nothing in the story reads the puzzle, and solving it changes no choice', () => {
  const users = [...passages.values()].filter((p) => /setup\.cipher|\$cipher|<<decoder>>/.test(p.text)).map((p) => p.name).sort();
  assert.deepEqual(users, ['D8_DutyLog', 'Notebook']);
  const logic = fs.readdirSync(path.join(ROOT, 'src/scripts/logic')).filter((f) => f !== 'cipher.js')
    .map((f) => fs.readFileSync(path.join(ROOT, 'src/scripts/logic', f), 'utf8')).join('\n');
  assert.doesNotMatch(logic, /\.cipher\b|setup\.cipher|CIPHER/, 'no rule reads the puzzle');
  // The same moment, solved and unsolved: identical choices, identical state apart from $cipher.
  let [name, v] = sim.newGame();
  for (const [label, target] of JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/ending-paths.json'), 'utf8')).Epilogue_Witness) {
    const live = structuredClone(v);
    const c = sim.view(name, live).choices.find((x) => x.label === label);
    [name, v] = sim.take(c, live);
    assert.equal(name, target);
    if (name === 'A2_Archive') break;
  }
  const plain = structuredClone(v);
  const solved = structuredClone(v); solved.cipher = { hints: 4, solved: true };
  for (const at of ['A2_Archive', 'D8_DutyLog']) {
    const a = structuredClone(plain); const b = structuredClone(solved);
    const ca = sim.view(at, a).choices.map((c) => c.label + c.target);
    const cb = sim.view(at, b).choices.map((c) => c.label + c.target);
    assert.deepEqual(cb, ca, at);
    delete b.cipher;
    assert.deepEqual(b, a, `${at}: the puzzle changes no other variable`);
  }
  // And it can never decide an ending.
  for (const key of ['finalDecision']) assert.ok(!(key in (plain.cipher || {})));
  assert.equal(setup.resolveEnding({ ...plain, cipher: { solved: true } }), setup.resolveEnding(plain));
});

test('a new game in the same browser session starts with the puzzle unsolved (fix, December 2026)', () => {
  // Object.assign(State.variables, setup.newGame()) overwrote keys but never removed
  // $cipher, so a puzzle solved in one game appeared solved in the next.
  const v = { ...setup.newGame(), cipher: { hints: 4, solved: true }, backTo: 'Epilogue_Witness', flags: { finalDecision: 'kept' } };
  setup.startNewGame(v);
  assert.equal(setup.cipherSolved(v), false);
  assert.ok(!('cipher' in v) && !('backTo' in v));
  assert.deepEqual(JSON.parse(JSON.stringify(v)), JSON.parse(JSON.stringify(setup.newGame())));
  // Every way of starting a new game uses it (StoryInit runs only on a fresh page).
  const resets = [...passages.values()].filter((p) => /setup\.newGame\(\)/.test(p.text)).map((p) => p.name);
  assert.deepEqual(resets, ['StoryInit']);
  for (const name of ['Start', 'Epilogue_Survivor', 'Epilogue_Witness', 'Epilogue_Loyalist', 'Epilogue_Scapegoat']) {
    assert.match(text(name), /<<run setup\.startNewGame\(State\.variables\)>>/, name);
  }
  assert.match(fs.readFileSync(path.join(ROOT, 'src/scripts/ui/tutorial.js'), 'utf8'), /dest === 'new'\) \{\s*setup\.startNewGame\(State\.variables\);/);
});
