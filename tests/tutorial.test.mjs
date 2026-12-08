// Training exercise (Phase 14): entry points, lessons, practice inputs, hints, skipping,
// completion, replay, and above all isolation from the player's game and saves.
//
// Two layers:
//  - the Node-safe rules (src/scripts/logic/training.js) and the Twee passages, read directly;
//  - the browser code (src/scripts/ui/tutorial.js) run for real against a small model of
//    SugarCube's State, Engine and Save (see makeSugarCube below). The model follows
//    SugarCube 2.30: one history moment, the active variables a copy of it, saves made of
//    the marshalled history, autosave on passage tags, and Config.saves.isAllowed
//    consulted before any save. It is not a browser: the browser checks are recorded in
//    docs/tutorial.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { parseTwee, linksOf } from './helpers/twee.mjs';
import { loadSetup } from './helpers/load-setup.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const passages = parseTwee(SRC);
const setup = loadSetup();
const text = (name) => passages.get(name).text;
const tutorialPassages = [...passages.values()].filter((p) => p.tags.includes('tutorial'));
const LESSON_PAGES = ['Tut_L1', 'Tut_Doc', 'Tut_L3', 'Tut_Terminal', 'Tut_L4', 'Tut_Call', 'Tut_L5', 'Tut_L6'];
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const clone = (x) => JSON.parse(JSON.stringify(x));
// Objects made inside the vm sandbox have other prototypes: compare plain copies.
const plain = (x) => (x === undefined ? x : clone(x));
const eq = (a, b, msg) => assert.deepEqual(plain(a), plain(b), msg);

// ---------------------------------------------------------------------------------------
// A small model of SugarCube 2.30 for running src/scripts/ui/tutorial.js.

const AUTOSAVE_TAGS = ['scene', 'document', 'conversation', 'phone', 'terminal', 'bulletin', 'side', 'stub', 'ending'];

function makeSugarCube() {
  const handlers = {};
  const macros = {};
  const sessionData = new Map();
  const localData = new Map();
  const storage = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
  const tagsOf = (title) => (passages.get(title) || { tags: [] }).tags;

  let history = [{ title: 'Start', variables: clone(setup.newGame()) }];
  let active = clone(history[0]);
  const log = [];
  const State = {
    get variables() { return active.variables; },
    get passage() { return active.title; },
    marshalForSave() { return { history: clone(history), index: 0 }; },
    unmarshalForSave(s) { history = clone(s.history); active = clone(history[s.index]); },
  };
  const Config = { saves: {} };
  const saveOf = () => {
    const save = { state: State.marshalForSave() };
    setup.commitStateToSave(save, active.variables); // Config.saves.onSave, as config.js sets it
    return save;
  };
  const Save = {
    autosave: {
      data: null,
      ok: () => true,
      has() { return this.data !== null; },
      get() { return this.data; },
      save() {
        if (Config.saves.isAllowed && !Config.saves.isAllowed()) { log.push('autosave refused'); return false; }
        this.data = saveOf(); log.push('autosave written'); return true;
      },
      load() { State.unmarshalForSave(this.data.state); Engine.show(); },
    },
    slots: {
      data: {},
      save(i) {
        if (Config.saves.isAllowed && !Config.saves.isAllowed()) { log.push('slot save refused'); return false; }
        this.data[i] = saveOf(); return true;
      },
    },
  };
  function render(title) {
    for (const h of handlers[':passagestart'] || []) h({ passage: { title, tags: tagsOf(title) } });
    log.push('show ' + title);
    if (tagsOf(title).some((t) => AUTOSAVE_TAGS.includes(t))) Save.autosave.save();
    for (const h of handlers[':passagedisplay'] || []) h({ passage: { title, tags: tagsOf(title) } });
  }
  const Engine = {
    play(title) { history = [{ title, variables: clone(active.variables) }]; active = clone(history[0]); render(title); },
    show() { active = clone(history[0]); render(active.title); },
  };
  const Dialog = { open: false, isOpen() { return this.open; }, close() { this.open = false; } };
  // jQuery stand-in: records event handlers; every other call is a chainable no-op.
  const chain = new Proxy(function () {}, { get: (t, k) => (k === 'length' ? 0 : () => chain), apply: () => chain });
  const $ = (target) => (target && target.nodeType === 9 ? {
    on(ev, fn) { (handlers[ev] ||= []).push(fn); return this; },
    trigger(ev, args) { for (const h of handlers[ev] || []) h({ type: ev }, ...(args || [])); return this; },
  } : chain);
  const document = { nodeType: 9 };
  const window = { sessionStorage: storage(sessionData), localStorage: storage(localData) };
  const context = vm.createContext({
    setup, State, Engine, Save, Config, Dialog, $, jQuery: $, document, window,
    Macro: { add: (name, def) => { macros[name] = def; } }, Story: { has: (n) => passages.has(n) },
  });
  vm.runInContext(read('scripts/ui/tutorial.js'), context, { filename: 'tutorial.js' });
  return {
    State, Engine, Save, Config, Dialog, log, macros, sessionData, localData,
    setActive(title, variables) { history = [{ title, variables: clone(variables) }]; active = clone(history[0]); },
    trigger: (ev, ...args) => $(document).trigger(ev, args),
  };
}

/** A game in progress: mid-way through Act I, standing in a document passage, with a
 *  clue marked in this passage after it was shown (a live change no save has yet). */
function gameInProgress(sc) {
  const v = setup.newGame();
  v.act = 'act1'; v.date = '19 АВГ 1991'; v.time = '10:15';
  v.trust.rudin = 2; v.trust.belova = -1; v.pulls.reform = 3; v.pulls.survival = 1; v.exposure = 2;
  v.flags.pDeskInit = true; v.flags.toldRudin = true; v.flags.pArchive = 'tactful';
  v.clues = ['union-treaty']; v.tray = ['d1', 'd2']; v.kept = ['d3']; v.glossary = ['vertushka'];
  v.docs = { d1: { seen: true, held: false, copied: false, destroyed: false, handed: false } };
  v.returnTo = 'P_Desk';
  sc.setActive('D2_RoutingSlip', v);
  sc.Save.autosave.save();      // the autosave made when the passage began
  sc.State.variables.clues.push('packet-7s'); // then marked by the player, unsaved
  sc.Save.slots.save(2);
  return clone(sc.State.variables);
}

// ---------------------------------------------------------------------------------------
// Entry points

test('entry points: title (recommended or plain), briefing for first-timers, How to play', () => {
  const start = text('Start');
  assert.match(start, /<<if setup\.tutorialRecommended\(\)>>[^]*?<<link "Training exercise · recommended for new players">><<run setup\.startTutorial\(\)>>/);
  assert.match(start, /<<if not setup\.tutorialRecommended\(\)>><<link "Training exercise \(tutorial\)">><<run setup\.startTutorial\(\)>>/);
  assert.ok(start.indexOf('recommended for new players') < start.indexOf('<<link "New game">>'), 'recommended before New game');
  assert.match(text('Briefing'), /<<if setup\.tutorialRecommended\(\)>><<link "First time\? Take the training exercise[^"]*">><<run setup\.startTutorial\(\)>>/);
  assert.match(text('HowToPlay'), /Training exercise/);
  const cfg = read('scripts/ui/config.js');
  assert.match(cfg, /Dialog\.append\(setup\.manualTrainingButton\(\)\)/, 'How to play ends with the training button');
  assert.match(read('scripts/ui/tutorial.js'), /setup\.manualTrainingButton = function[^]*?setup\.startTutorial\(\)/);
});

test('the tutorial is recommended only to first-time players and is never forced', () => {
  const sc = makeSugarCube();
  assert.equal(sc.State.variables.tutorial, undefined);
  assert.equal(setup.tutorialRecommended(), true, 'no record, no autosave: recommended');
  sc.Save.autosave.save();
  assert.equal(setup.tutorialRecommended(), false, 'a returning player (autosave) is not pushed');
  const sc2 = makeSugarCube();
  setup.tutorialRecord('skipped');
  assert.equal(setup.tutorialRecommended(), false, 'declined once: not recommended again');
  // New game never routes through the tutorial.
  assert.match(text('Start'), /<<link "New game">><<run Object\.assign\(State\.variables, setup\.newGame\(\)\)>><<goto "Briefing">>/);
  assert.ok(sc2);
});

// ---------------------------------------------------------------------------------------
// Lessons and practice inputs

test('six lessons, each with a progress indicator, an objective, skip and leave controls, and a hint', () => {
  eq(setup.TRAINING.lessons.map((l) => l.n), [1, 2, 3, 4, 5, 6]);
  for (const l of setup.TRAINING.lessons) {
    assert.ok(passages.get(l.passage).tags.includes('tutorial'), l.passage);
  }
  for (const name of LESSON_PAGES) {
    const t = text(name);
    assert.match(t, /<<tutprogress>>/, `${name}: progress`);
    assert.match(t, /class="tut-objective"/, `${name}: objective`);
    assert.match(t, /<<tutcontrols>>/, `${name}: skip and leave`);
  }
  for (const name of ['Tut_L1', 'Tut_Doc', 'Tut_L3', 'Tut_Terminal', 'Tut_L4', 'Tut_L5', 'Tut_L6']) {
    assert.match(text(name), /<<tuthint>>/, `${name}: hint`);
  }
  for (const name of ['Tut_Welcome', 'Tut_Done']) assert.ok(passages.get(name).tags.includes('tutorial-cover'));
});

test('lesson progression: each lesson leads to the next, and completion is lesson 7', () => {
  const v = setup.trainingState('title', 'Start');
  const seen = [];
  for (let n = 1; n <= 7; n++) seen.push(setup.trainingGo(v, n));
  eq(seen, ['Tut_L1', 'Tut_Doc', 'Tut_L3', 'Tut_L4', 'Tut_L5', 'Tut_L6', 'Tut_Done']);
  assert.equal(setup.trainingGo(v, 99), 'Tut_Done', 'clamped');
  // The phone rings only for lesson 4, and stops once answered or skipped.
  const w = setup.trainingState('title', 'Start');
  setup.trainingGo(w, 4);
  assert.equal(w.phone.passage, 'Tut_Call');
  setup.trainingGo(w, 5);
  assert.equal(w.phone, null);
  // Opening the memo, terminal or call moves the training on; "Return to desk" leads to the current lesson.
  const a = setup.trainingState('game', 'P_Desk');
  setup.trainingGo(a, 1);
  setup.trainingArrive(a, 'Tut_Doc');
  assert.equal(a.tutorial.lesson, 2); assert.equal(a.tutorial.memoRead, true); assert.equal(a.returnTo, 'Tut_Doc');
  setup.trainingArrive(a, 'Notebook');
  assert.equal(a.returnTo, 'Tut_Doc', 'the Notebook during lesson 2 returns to the memo');
  assert.equal(a.tutorial.opened.notebook, true);
  setup.trainingArrive(a, 'Tut_Terminal');
  assert.equal(a.tutorial.lesson, 3); assert.equal(a.returnTo, 'Tut_L3');
  // Every navigation inside the tutorial stays inside it (or opens a read-only tool page).
  const allowed = new Set([...tutorialPassages.map((p) => p.name), 'Notebook', 'Dictionary', 'NotesIndex']);
  for (const p of tutorialPassages) for (const t of linksOf(p.text)) assert.ok(allowed.has(t), `${p.name} -> ${t}`);
});

test('practice registry: forgiving input, unlimited attempts, specific feedback', () => {
  for (const q of ['УК-17', 'ук17', 'YK-17', 'yk 17', 'UK-17', 'uk 17', 'поиск УК-17', 'search yk-17', ' УК–17 ']) {
    assert.equal(setup.trainingSearch(q).status, 'found', q);
  }
  eq([...setup.trainingSearch('YK-17').lines], setup.TRAINING.record);
  assert.match(setup.TRAINING.record.join(' '), /training record: not part of the story/);
  const cases = { '17': 'number', 'УК-71': 'letters', 'UK': 'letters', 'hello': null, '': null, '7/С': null };
  for (const [q, near] of Object.entries(cases)) {
    const r = setup.trainingSearch(q);
    assert.equal(r.status, 'notfound', q);
    assert.equal(r.near, near, q);
    eq([...r.lines], ['ЗАПИСЬ НЕ НАЙДЕНА', 'RECORD NOT FOUND']);
  }
  // The real registry knows nothing of the practice number, and the practice registry
  // nothing of the real files.
  const real = setup.newGame();
  assert.equal(setup.searchRegistry('УК-17', real).status, 'notfound');
  for (const rec of setup.registry) for (const k of rec.keys) assert.equal(setup.trainingSearch(k).status, 'notfound', k);
});

test('wrong searches: feedback each time, the hint opens after two, attempts are unlimited', () => {
  const sc = makeSugarCube();
  sc.setActive('Tut_Terminal', setup.trainingState('title', 'Start'));
  for (let i = 1; i <= 5; i++) sc.trigger(':registrysearch', setup.trainingSearch('wrong ' + i));
  assert.equal(sc.State.variables.tutorial.fails, 5);
  assert.equal(sc.State.variables.tutorial.found, false);
  assert.equal(setup.TRAINING.hintAfter, 2);
  assert.match(read('scripts/ui/tutorial.js'), /if \(t\.fails >= setup\.TRAINING\.hintAfter\) \{\s*\$\('#passages \.tut-hint'\)\.attr\('open', ''\);/);
  sc.trigger(':registrysearch', setup.trainingSearch('YK-17'));
  assert.equal(sc.State.variables.tutorial.found, true, 'success after failures');
  // The terminal reports every search, and uses the practice registry only in training.
  const term = read('scripts/ui/terminal.js');
  assert.match(term, /setup\.isTraining\(v\) \? setup\.trainingSearch\(query\) : setup\.searchRegistry\(query, v\)/);
  assert.match(term, /\$\(document\)\.trigger\(':registrysearch', \[result, query\]\)/);
});

test('lesson 4 and 5: different answers and decisions give different consequences, in words', () => {
  const replies = Object.values(setup.TRAINING_ANSWERS).map((a) => a.effect);
  assert.equal(new Set(replies).size, 3);
  const outcomes = {};
  for (const choice of ['file', 'keep', 'show']) {
    const v = setup.trainingState('title', 'Start');
    outcomes[choice] = { lines: setup.trainingDecide(v, choice), v };
    eq([...v.tutorial.consequences], outcomes[choice].lines);
  }
  assert.equal(outcomes.file.v.pulls.loyalty, 1);
  assert.equal(outcomes.keep.v.tutorial.memo, 'kept');
  assert.equal(outcomes.show.v.exposure, 1);
  assert.notEqual(setup.stateOfMind(outcomes.file.v), setup.stateOfMind(outcomes.keep.v));
  // Trying again starts from the same clean desk: nothing accumulates.
  const v = setup.trainingState('title', 'Start');
  setup.trainingDecide(v, 'show'); setup.trainingDecide(v, 'show'); setup.trainingDecide(v, 'file');
  eq({ ...v.pulls }, { loyalty: 1, reform: 0, survival: 0 });
  assert.equal(v.exposure, 0);
  assert.throws(() => setup.trainingDecide(v, 'burn'));
  // Concepts named, never numbers or thresholds.
  const l5 = text('Tut_L5');
  for (const c of ['Loyalty', 'Reform', 'Survival', 'Exposure', 'Trust', 'Documents']) assert.match(l5, new RegExp(c));
  const allWords = [...Object.values(outcomes).flatMap((o) => o.lines), ...replies].join(' ');
  assert.doesNotMatch(allWords, /\d/);
});

// ---------------------------------------------------------------------------------------
// Isolation

test('the training state is separate: same shape as a new game, plus the tutorial record', () => {
  const t = setup.trainingState('game', 'P_Desk');
  eq(Object.keys(t).sort(), [...Object.keys(setup.newGame()), 'tutorial'].sort());
  assert.equal(setup.isTraining(t), true);
  assert.equal(setup.isTraining(setup.newGame()), false);
  eq(Object.keys(setup.newGame()).includes('tutorial'), false, 'no tutorial state in a real game');
  // Tutorial passages are never on the autosave list.
  const autosave = read('scripts/ui/config.js').match(/Config\.saves\.autosave = \[([^\]]*)\]/)[1];
  const listed = [...autosave.matchAll(/'(\w+)'/g)].map((m) => m[1]);
  for (const p of tutorialPassages) eq(p.tags.filter((t2) => listed.includes(t2)), [], p.name);
});

test('the tutorial cannot touch story rules: no story flags, trust, packet or ending calls', () => {
  const code = read('scripts/logic/training.js') + read('scripts/ui/tutorial.js');
  assert.doesNotMatch(code, /adjustTrust|markClue|setDoc|decide(Filing|Route|Final)|ENDINGS|endingPassage|resolveEnding|\.flags\b|\.trust\b/);
  const twee = tutorialPassages.map((p) => p.text).join('\n');
  assert.doesNotMatch(twee, /\$(flags|trust|docs|clues|exposure|pulls)\b|setup\.(adjustTrust|addPull|addExposure|markClue|setDoc|decide)/);
  assert.doesNotMatch(twee, /<<clue /, 'the practice phrase uses <<practiceclue>>, not a real clue');
  // No story passage leads into the tutorial: it is entered only by setup.startTutorial().
  for (const p of passages.values()) {
    if (p.tags.includes('tutorial')) continue;
    // Only the desk panels and the Notebook (its training page) include tutorial passages.
    for (const t2 of linksOf(p.text)) assert.ok(!/^Tut_/.test(t2) || p.tags.includes('panel') || p.name === 'Notebook', `${p.name} -> ${t2}`);
  }
});

test('replaying mid-game returns the same game: passage, variables (with live changes), autosave and slots untouched', () => {
  const sc = makeSugarCube();
  const before = gameInProgress(sc);
  const auto = clone(sc.Save.autosave.data);
  const slot = clone(sc.Save.slots.data[2]);
  setup.startTutorial();
  assert.equal(sc.State.passage, 'Tut_Welcome');
  assert.equal(setup.isTraining(sc.State.variables), true);
  assert.equal(sc.State.variables.tutorial.origin, 'game');
  assert.equal(sc.State.variables.tutorial.from, 'D2_RoutingSlip');
  assert.equal(sc.State.variables.trust.rudin, 0, 'the training desk starts clean');
  // Play the training: every lesson, the practice decision, the real tool pages.
  setup.tutorialGo(1);
  sc.Engine.play('Tut_Doc');
  sc.State.variables.tutorial.marked = true;
  setup.tutorialGo(3);
  sc.Engine.play('Tut_Terminal');
  sc.trigger(':registrysearch', setup.trainingSearch('nope'));
  sc.trigger(':registrysearch', setup.trainingSearch('YK-17'));
  setup.tutorialGo(4);
  sc.Engine.play('Tut_Call');
  setup.tutorialGo(5);
  setup.trainingDecide(sc.State.variables, 'show');
  setup.tutorialGo(6);
  for (const page of ['Notebook', 'Dictionary', 'NotesIndex']) sc.Engine.play(page); // tagged `side`: would autosave
  assert.equal(sc.Save.slots.save(3), false, 'save slots refused during training');
  setup.tutorialGo(7);
  assert.equal(sc.State.passage, 'Tut_Done');
  assert.ok(sc.log.includes('autosave refused'), 'the tool pages tried to autosave and were refused');
  sc.log.length = 0;
  setup.exitTutorial('back');
  assert.equal(sc.State.passage, 'D2_RoutingSlip');
  eq(clone(sc.State.variables), before, 'identical variables, including the clue marked in the passage');
  eq(sc.Save.autosave.data, auto, 'autosave untouched');
  eq(sc.Save.slots.data[2], slot, 'save slot untouched');
  assert.equal(sc.Save.slots.data[3], undefined);
  eq(sc.log, ['show D2_RoutingSlip', 'autosave refused'], 'returning re-shows the passage without writing the autosave');
  assert.equal(sc.Config.saves.isAllowed(), true, 'saving works again afterwards');
  assert.equal(sc.sessionData.size, 0, 'the kept copy is cleared');
  // The restored game plays on and saves normally.
  sc.Engine.play('P_Desk');
  assert.equal(sc.Save.autosave.data.state.history[0].title, 'P_Desk');
});

test('skipping, leaving mid-lesson, restarting and leaving again all restore the same game', () => {
  const sc = makeSugarCube();
  const before = gameInProgress(sc);
  const auto = clone(sc.Save.autosave.data);
  setup.startTutorial();
  setup.tutorialSkipAll('back'); // "Not now" on the welcome page
  assert.equal(sc.State.passage, 'D2_RoutingSlip');
  eq(clone(sc.State.variables), before);
  setup.startTutorial();
  setup.tutorialGo(3);
  setup.startTutorial(); // restart from How to play inside the training
  assert.equal(sc.State.passage, 'Tut_Welcome');
  assert.equal(sc.State.variables.tutorial.lesson, 0);
  assert.equal(sc.State.variables.tutorial.from, 'D2_RoutingSlip', 'restart keeps where it came from');
  setup.tutorialGo(2);
  setup.exitTutorial('back');
  eq(clone(sc.State.variables), before, 'restart did not replace the kept game with training state');
  eq(sc.Save.autosave.data, auto);
});

test('a reload during training: the kept game survives in session storage', () => {
  const sc = makeSugarCube();
  const before = gameInProgress(sc);
  setup.startTutorial();
  setup.tutorialGo(2);
  const kept = sc.sessionData.get('kremlin-files.tutorial-stash');
  assert.ok(kept, 'kept in sessionStorage');
  // A fresh page (new script instance) with SugarCube's own session state restored.
  const sc2 = makeSugarCube();
  sc2.sessionData.set('kremlin-files.tutorial-stash', kept);
  sc2.setActive('Tut_Doc', clone(sc.State.variables));
  assert.equal(sc2.Config.saves.isAllowed(), false, 'still no saving after the reload');
  setup.exitTutorial('back');
  assert.equal(sc2.State.passage, 'D2_RoutingSlip');
  eq(clone(sc2.State.variables), before);
  // And if the kept copy is gone (storage cleared), leaving never invents a game: title, clean state.
  const sc3 = makeSugarCube();
  sc3.setActive('Tut_L3', setup.trainingState('game', 'P_Desk'));
  setup.exitTutorial('back');
  assert.equal(sc3.State.passage, 'Start');
  assert.equal(setup.isTraining(sc3.State.variables), false);
});

test('completion from the title: new game, continue the autosave, or title, without touching saves', () => {
  for (const dest of ['new', 'continue', 'title', 'back']) {
    const sc = makeSugarCube();
    const game = gameInProgress(sc);
    const auto = clone(sc.Save.autosave.data);
    sc.Engine.play('Start'); // the player went to the title screen
    setup.startTutorial();
    assert.equal(sc.State.variables.tutorial.origin, 'title');
    setup.tutorialGo(7);
    assert.equal(setup.tutorialRecord(), 'done');
    setup.exitTutorial(dest);
    eq(sc.Save.autosave.data, auto, `${dest}: autosave untouched`);
    assert.equal(setup.isTraining(sc.State.variables), false);
    if (dest === 'new') {
      assert.equal(sc.State.passage, 'Briefing');
      eq(clone(sc.State.variables).trust, setup.newGame().trust);
      eq(clone(sc.State.variables).clues, []);
    } else if (dest === 'continue') {
      assert.equal(sc.State.passage, 'D2_RoutingSlip');
      // The autosave was written when the passage began, before the clue was marked.
      eq(clone(sc.State.variables), { ...game, clues: ['union-treaty'] }, 'exactly the autosaved game');
    } else {
      assert.equal(sc.State.passage, 'Start');
    }
  }
  const done = text('Tut_Done');
  assert.match(done, /<<link "Continue your saved game">><<run setup\.exitTutorial\("continue"\)>>/);
  assert.match(done, /<<link "Begin a new game →">><<run setup\.exitTutorial\("new"\)>>/);
  assert.match(done, /<<link "Return to the title screen">><<run setup\.exitTutorial\("title"\)>>/);
  assert.match(done, /setup\.trainingReturnLabel\(\$tutorial\)[^]*?setup\.exitTutorial\("back"\)/);
  assert.equal(setup.trainingReturnLabel({ origin: 'game', from: 'P_Desk' }), 'Return to your game');
  assert.equal(setup.trainingReturnLabel({ origin: 'game', from: 'Briefing' }), 'Return to your personnel file');
  assert.equal(setup.trainingReturnLabel({ origin: 'title', from: 'Start' }), 'Return to the title screen');
});

test('the save guard: refused while training and while restoring, allowed otherwise', () => {
  const sc = makeSugarCube();
  gameInProgress(sc);
  assert.equal(sc.Config.saves.isAllowed(), true);
  setup.startTutorial();
  assert.equal(sc.Config.saves.isAllowed(), false);
  let during = null;
  const show = sc.Engine.show;
  sc.Engine.show = () => { during = sc.Config.saves.isAllowed(); show(); };
  setup.exitTutorial('back');
  assert.equal(during, false, 'no save while the game is being put back');
  assert.equal(sc.Config.saves.isAllowed(), true);
});

// ---------------------------------------------------------------------------------------
// Presentation

test('the training is labelled as such, invents no history, and gives nothing away', () => {
  const all = tutorialPassages.map((p) => p.text).join('\n');
  assert.match(text('Tut_Welcome'), /not part of the story and did not happen in August 1991/);
  assert.match(text('Tut_Welcome'), /does not depict a real Soviet training course/);
  assert.match(text('Tut_Doc'), /Fictional practice document/);
  assert.match(text('Tut_Call'), /Practice character · not in the story/);
  assert.match(read('scripts/ui/tutorial.js'), /Training exercise · not part of the story/);
  assert.match(text('PanelCalendar'), /<<if \$tutorial>>[^]*?Training/);
  // No characters, plot, packet, coup or endings; no thresholds.
  assert.doesNotMatch(all, /7\/С|7\/C|Packet|coup|ГКЧП|State Committee|Rudin|Belova|Zaitsev|Markova|Witness|Loyalist|Scapegoat|Survivor|19 August|threshold|EXPOSURE_THRESHOLD|COMMITTED/);
  // The only historical note used is the existing, sourced one about the terminal.
  eq([...new Set([...all.matchAll(/<<note "([^"]+)">>/g)].map((m) => m[1]))], ['office-computers']);
});

test('no Russian is required: every Russian element is translated, and Latin input works', () => {
  const all = tutorialPassages.map((p) => p.text).join('\n');
  // Choice labels are English.
  for (const m of all.matchAll(/<<link "((?:[^"\\]|\\.)*)"/g)) assert.doesNotMatch(m[1], /[А-Яа-яЁё]/, m[1]);
  assert.match(text('Tut_L3'), /Latin letters work/);
  assert.match(text('Tut_Doc'), /“for official use only”/);
  // Only existing glossary words are used (the glossary is unchanged).
  for (const m of all.matchAll(/<<ru "([^"]+)"/g)) assert.ok(setup.glossary[m[1]], m[1]);
});

test('accessibility: state in words, live feedback, keyboard-operable controls', () => {
  const ui = read('scripts/ui/tutorial.js');
  assert.match(ui, /role="status" aria-live="polite"/, 'feedback is announced');
  assert.match(ui, /aria-current', 'step'/, 'the current lesson is marked for assistive technology');
  assert.match(ui, /'✓ done' : '○ to do'/, 'tasks say done / to do in words');
  assert.match(ui, /\(ok \? 'Correct\. ' : 'Not quite\. '\)/, 'feedback is not colour alone');
  assert.match(ui, /<details class="tut-hint">/, 'hints use a native, keyboard-operable disclosure');
  assert.doesNotMatch(ui, /<div[^>]*onclick|<span[^>]*on\('click'/, 'controls are buttons or links');
  const css = read('styles/tutorial.css');
  assert.match(css, /prefers-reduced-motion: no-preference/, 'motion only when allowed');
  // Pointers on the desk are text, not only a highlight.
  assert.match(text('Tut_PanelTray'), /Training: open this file/);
  assert.match(text('PanelPhone'), /Training: open the terminal/);
  assert.match(text('PanelPhone'), /Training: answer the call/);
  // The practice caller has no portrait: the drawn silhouette is used, so nothing depends on images.
  assert.doesNotMatch(text('Tut_Call'), /data-who=|<img/);
});

test('the generated outputs contain the tutorial', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const twee = fs.readFileSync(path.join(ROOT, 'twine', 'the-kremlin-files.twee'), 'utf8');
  for (const name of ['Tut_Welcome', 'Tut_L1', 'Tut_Doc', 'Tut_L3', 'Tut_Terminal', 'Tut_L4', 'Tut_Call', 'Tut_L5', 'Tut_L6', 'Tut_Done']) {
    assert.match(html, new RegExp(`name="${name}"`), `index.html has ${name}`);
    assert.match(twee, new RegExp(`^:: ${name} `, 'm'), `Twine export has ${name}`);
  }
  assert.ok(html.includes('setup.trainingArrive'), 'index.html has the training scripts');
});
