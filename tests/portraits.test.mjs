// Character portraits (Phase 12): data, files, placement and isolation from the story.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSetup } from './helpers/load-setup.mjs';
import { parseTwee } from './helpers/twee.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const setup = loadSetup();
const passages = parseTwee(path.join(ROOT, 'src'));

test('each character has a portrait file, a relative path and alternative text', () => {
  const expected = ['volkov', 'rudin', 'belova', 'zaitsev', 'markova', 'aide'];
  assert.deepEqual(Object.keys(setup.portraits).sort(), expected.sort());
  for (const [who, p] of Object.entries(setup.portraits)) {
    assert.match(p.src, /^assets\/portraits\/[a-z-]+\.svg$/, `${who}: relative path, no leading slash`);
    const file = path.join(ROOT, p.src);
    assert.ok(fs.existsSync(file), `${who}: ${p.src} exists`);
    const svg = fs.readFileSync(file, 'utf8');
    assert.ok(svg.length < 8000, `${who}: small file (${svg.length} bytes)`);
    assert.match(svg, /<title>[^<]+<\/title>/);
    assert.doesNotMatch(svg, /<image|href="http|xlink:href="(?!#)/, `${who}: self-contained, no embedded or external images`);
    assert.ok(p.alt && p.name, `${who}: alt text and name`);
  }
  assert.match(setup.portraits.aide.alt, /No photograph on file/, 'Sergei is never seen: no invented face');
});

test('portraits are illustrations and say so', () => {
  for (const who of ['volkov', 'rudin', 'belova', 'zaitsev', 'markova']) {
    assert.match(setup.portraits[who].alt, /\(illustration\)/, who);
    assert.match(fs.readFileSync(path.join(ROOT, setup.portraits[who].src), 'utf8'), /\(illustration\)/);
  }
  const doc = fs.readFileSync(path.join(ROOT, 'docs', 'images.md'), 'utf8');
  for (const f of fs.readdirSync(path.join(ROOT, 'assets', 'portraits'))) assert.match(doc, new RegExp(f.replace('.', '\\.')), `docs/images.md lists ${f}`);
  assert.match(fs.readFileSync(path.join(ROOT, 'src', 'academic', 'credits.twee'), 'utf8'), /Portraits/);
});

test('the generator reproduces the committed files exactly', async () => {
  const before = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'assets', 'portraits')).map((f) => [f, fs.readFileSync(path.join(ROOT, 'assets', 'portraits', f), 'utf8')]));
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'make-portraits.mjs')], { stdio: 'ignore' });
  for (const [f, text] of Object.entries(before)) assert.equal(fs.readFileSync(path.join(ROOT, 'assets', 'portraits', f), 'utf8'), text, f);
});

test('placement: the personnel file, the Notebook, and the existing conversation frames only', () => {
  const uses = [...passages.values()].filter((p) => /setup\.portraits|setup\.notebookPeople|class="portrait/.test(p.text)).map((p) => p.name).sort();
  assert.deepEqual(uses, ['Briefing', 'Notebook']);
  assert.match(passages.get('Briefing').text, /@alt="setup\.portraits\.volkov\.alt"/);
  assert.match(passages.get('Notebook').text, /@alt="setup\.portraits\[_p\.who\]\.name"/);
  const whos = new Set([...passages.values()].flatMap((p) => [...p.text.matchAll(/data-who="(\w+)"/g)].map((m) => m[1])));
  for (const w of whos) assert.ok(w in setup.portraits || w === 'investigator', `speaker ${w} has a portrait (the investigator deliberately has none)`);
});

test('the Notebook pairs each line with the right person, in words as before', () => {
  const v = setup.newGame();
  v.act = 'act1'; v.flags.markovaContact = true; v.trust.rudin = 2;
  const people = setup.notebookPeople(v);
  assert.deepEqual([...people.map((p) => p.who)], ['rudin', 'belova', 'zaitsev', 'markova']);
  assert.deepEqual([...people.map((p) => p.line)], [...setup.peopleNotes(v)]);
  assert.match(people[0].line, /Rudin/);
  assert.match(people[2].line, /Zaitsev/);
  assert.match(people[3].line, /Lena Markova/);
  assert.equal(setup.notebookPeople(setup.newGame()).length, 0, 'nobody before Act I, as before');
});

test('portraits add no story state and touch no mechanics', () => {
  assert.deepEqual([...Object.keys(setup.newGame())].sort(),
    ['act', 'clues', 'date', 'docs', 'exposure', 'flags', 'glossary', 'kept', 'notesSeen', 'phone', 'pulls', 'returnTo', 'time', 'tray', 'trust']);
  for (const f of ['src/scripts/data/portraits.js', 'src/scripts/ui/portrait-frames.js']) {
    const js = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.doesNotMatch(js, /State\.variables\.\w+\s*=[^=]|\bv\.\w+(\.\w+)*\s*=[^=]/, `${f} writes no story variable`);
  }
  const frames = fs.readFileSync(path.join(ROOT, 'src/scripts/ui/portrait-frames.js'), 'utf8');
  assert.match(frames, /try \{/);
  assert.match(frames, /addEventListener\('error'/, 'missing images are removed');
});
