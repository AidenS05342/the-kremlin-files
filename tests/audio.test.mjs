// Audio (Phases 10, 11 and 13): the Node-safe rules in src/scripts/data/audio-cues.js,
// and static checks that sound can never affect the story. Playback itself is browser
// only and is checked in the browser (see docs/audio.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSetup } from './helpers/load-setup.mjs';
import { parseTwee } from './helpers/twee.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const setup = loadSetup();
const passages = parseTwee(SRC);
const engine = fs.readFileSync(path.join(SRC, 'scripts', 'ui', 'audio.js'), 'utf8');
const synthNames = [...engine.matchAll(/^\t\t(\w+): function \(out, t\)/gm)].map((m) => m[1]);

test('defaults: sound on, ambience off until chosen, every volume within range', () => {
  const d = setup.AUDIO_DEFAULTS;
  assert.equal(d.audioMaster, true);
  assert.equal(d.audioAmbient, false);
  for (const k of ['audioMasterVolume', 'audioAmbientVolume', 'audioEffectsVolume']) assert.ok(d[k] >= 0 && d[k] <= 100, k);
  for (const k of Object.keys(d)) assert.match(engine, new RegExp(`Setting\\.add(Toggle|Range)\\('${k}'`), `${k} is a setting`);
});

test('sound cues: few, and each tied to something shown in the text', () => {
  const v = (a1Decision) => ({ flags: { a1Decision } });
  assert.equal(setup.audioCueFor('A1_Call_Belova', ['scene', 'phone'], v()), 'lift');
  assert.equal(setup.audioCueFor('D4_List', ['document'], v()), 'paper');
  assert.equal(setup.audioCueFor('A1_End', ['scene'], v('copied')), 'typewriter');
  assert.equal(setup.audioCueFor('A1_End', ['scene'], v('kept')), 'drawer');
  assert.equal(setup.audioCueFor('A1_End', ['scene'], v('filed')), null);
  assert.equal(setup.audioCueFor('A3_Shredder', ['scene'], v()), 'shredder');
  let withCue = 0;
  for (const p of passages.values()) {
    const cue = setup.audioCueFor(p.name, p.tags, v('copied'));
    if (cue) { withCue++; assert.ok(synthNames.includes(cue), `${cue} has a sound`); }
  }
  assert.ok(withCue < passages.size / 3, 'most passages are silent');
  assert.equal(setup.audioShouldRing({ phone: { passage: 'A1_Call_Belova' } }), true);
  assert.equal(setup.audioShouldRing({ phone: null }), false);
});

test('pronunciation uses a Russian voice or none: never another language', () => {
  const en = { name: 'Samantha', lang: 'en-US', localService: true };
  const ru = { name: 'Milena', lang: 'ru-RU', localService: true };
  const ruNet = { name: 'Google русский', lang: 'ru-RU', localService: false };
  const uk = { name: 'Lesya', lang: 'uk-UA', localService: true };
  assert.equal(setup.pickRussianVoice([en, uk]), null);
  assert.equal(setup.pickRussianVoice([]), null);
  assert.equal(setup.pickRussianVoice(undefined), null);
  assert.equal(setup.pickRussianVoice([en, ruNet, ru]), ru, 'prefers an installed ru-RU voice');
  assert.equal(setup.pickRussianVoice([en, { name: 'x', lang: 'ru' }]).lang, 'ru');
  assert.match(engine, /u\.voice = voice/, 'the chosen voice is set explicitly');
});

test('abbreviations and reconstructed forms are not pronounced; every other term is', () => {
  const skip = Object.keys(setup.AUDIO_NOT_PRONOUNCED).sort();
  assert.deepEqual(skip, ['gkchp', 'paket-sem-es', 'tsk-kpss']);
  for (const id of Object.keys(setup.glossary)) assert.equal(setup.pronounceable(id), !skip.includes(id), id);
  assert.equal(setup.pronounceable('nonexistent'), false);
});

test('sound never changes the story: no story passage calls the audio system, and it writes no story variable', () => {
  const calls = [...passages.values()].filter((p) => /setup\.audio\b/.test(p.text)).map((p) => p.name).sort();
  // Tut_PanelBar is the desk bar shown during the training exercise (Phase 14).
  assert.deepEqual(calls, ['PanelBar', 'Start', 'Tut_PanelBar'], 'only the Sound links on the title screen and desk bar');
  assert.doesNotMatch(engine, /State\.variables\.\w+\s*=[^=]|\bv\.\w+(\.\w+)*\s*=[^=]/, 'audio.js assigns no story variable');
  assert.doesNotMatch(fs.readFileSync(path.join(SRC, 'scripts', 'data', 'audio-cues.js'), 'utf8'), /\bv\.\w+(\.\w+)*\s*=[^=]/);
  assert.ok(!('audio' in setup.newGame()), 'no audio state in a new game');
});

test('the Dictionary offers pronunciation only through labelled, initially hidden buttons', () => {
  const d = passages.get('Dictionary').text;
  assert.match(d, /<button type="button" class="say-btn" hidden @data-term="_g" @aria-label=/);
  assert.match(d, /class="dict-voice" aria-live="polite"/);
  assert.match(engine, /computer-synthesized Russian voice/);
  assert.match(engine, /no Russian voice installed/);
  assert.match(engine, /will not use a voice for another language/);
});

test('audio is guarded: no context before a gesture, and hooks cannot stop the story', () => {
  assert.match(engine, /if \(!unlocked\) \{ return null; \}/);
  for (const hook of [':passageinit', ':passagedisplay']) {
    const i = engine.indexOf(`'${hook}'`);
    assert.ok(i > 0 && /try \{/.test(engine.slice(i, i + 120)), `${hook} handler is wrapped in try`);
  }
});

test('script file names are unique (Tweego names script passages by file name)', () => {
  const names = [];
  const walk = (dir) => { for (const f of fs.readdirSync(dir, { withFileTypes: true })) f.isDirectory() ? walk(path.join(dir, f.name)) : f.name.endsWith('.js') && names.push(f.name); };
  walk(path.join(SRC, 'scripts'));
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
});

test('there are no audio files to license, and the audio documentation covers every sound', () => {
  const files = [];
  const walk = (dir) => { if (!fs.existsSync(dir)) return; for (const f of fs.readdirSync(dir, { withFileTypes: true })) f.isDirectory() ? walk(path.join(dir, f.name)) : files.push(f.name); };
  walk(path.join(ROOT, 'src')); walk(path.join(ROOT, 'assets'));
  assert.deepEqual(files.filter((f) => /\.(mp3|ogg|oga|wav|m4a|aac|flac|webm|opus)$/i.test(f)), []);
  const doc = fs.readFileSync(path.join(ROOT, 'docs', 'audio.md'), 'utf8');
  for (const name of [...synthNames, 'ambient']) assert.match(doc, new RegExp(`\`${name}\``), `docs/audio.md describes ${name}`);
  assert.match(fs.readFileSync(path.join(SRC, 'academic', 'credits.twee'), 'utf8'), /synthesized/i);
});
