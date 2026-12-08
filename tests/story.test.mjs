// Story-graph and cross-reference checks over the Twee source in src/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parseTwee, linksOf } from './helpers/twee.mjs';

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const passages = parseTwee(SRC);

// Passages reached through interface panels, $tray, or the bar rather than story links.
// The training exercise (tag `tutorial`, Phase 14) is entered by script from the title
// screen, the briefing and How to play, and is left by script; tests/tutorial.test.mjs
// checks its own graph.
const INTERFACE_TAGS = ['panel', 'side', 'academic', 'stub', 'document', 'terminal', 'title', 'manual', 'tutorial'];
const TERMINAL_TAGS = ['ending', 'stub', 'panel', 'side', 'academic', 'document', 'terminal', 'manual', 'tutorial'];
const hasAny = (p, tags) => p.tags.some((t) => tags.includes(t));
// A3_Exit's ending link is computed (setup.endingPassage); it can lead to any ending.
const storyLinks = (p) => [...linksOf(p.text), ...(p.text.includes('setup.endingPassage(') ? [...Object.values(setup.ENDINGS), setup.ENDING_UNRESOLVED] : [])];

test('parser handles all link forms', () => {
  const got = linksOf('[[A]] [[b|B]] [[c->C]] [[D<-d]] <<link "e" "E">> <<goto "F">> <<include "G">> data-passage="H" <<button "i" "I">>');
  assert.deepEqual([...got].sort(), ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']);
});

test('every link target exists', () => {
  const missing = [];
  for (const p of passages.values()) {
    for (const target of linksOf(p.text)) {
      if (!passages.has(target)) missing.push(`${p.name} -> ${target}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('every main-line passage is reachable from Start', () => {
  assert.ok(passages.has('Start'), 'Start passage exists');
  const seen = new Set(['Start']);
  const queue = ['Start'];
  while (queue.length) {
    const p = passages.get(queue.shift());
    for (const t of storyLinks(p)) {
      if (passages.has(t) && !seen.has(t)) { seen.add(t); queue.push(t); }
    }
  }
  const unreachable = [...passages.values()]
    .filter((p) => !p.special && !seen.has(p.name) && !hasAny(p, INTERFACE_TAGS))
    .map((p) => p.name);
  assert.deepEqual(unreachable, []);
});

test('no dead ends', () => {
  const dead = [...passages.values()]
    .filter((p) => !p.special && !hasAny(p, TERMINAL_TAGS) && p.name !== 'Start' && storyLinks(p).length === 0)
    .map((p) => p.name);
  assert.deepEqual(dead, []);
});

// ---- Content data cross-references (Task 4) ----
import { loadSetup } from './helpers/load-setup.mjs';
import { macroArgs } from './helpers/twee.mjs';
const setup = loadSetup();
const allText = [...passages.values()].map((p) => p.text).join('\n');

test('glossary has ≥25 complete entries', () => {
  const entries = Object.entries(setup.glossary || {});
  assert.ok(entries.length >= 25, `only ${entries.length} glossary entries`);
  for (const [id, g] of entries) {
    assert.ok(g.ru && g.translit && g.en, `incomplete glossary entry ${id}`);
  }
});

test('every source has a type and a Chicago citation', () => {
  const entries = Object.entries(setup.sources || {});
  assert.ok(entries.length >= 10);
  for (const [key, s] of entries) {
    assert.ok(['scholarly', 'primary', 'reference'].includes(s.type), `${key} type`);
    assert.ok(s.chicago && s.chicago.length > 20, `${key} citation`);
    assert.equal(typeof s.verified, 'boolean', `${key} verified flag`);
  }
});

test('every note has a verification status, and partial notes say what remains', () => {
  for (const [id, n] of Object.entries(setup.notes)) {
    assert.ok(['verified', 'partial', 'reconstruction'].includes(n.status), `${id}: bad status ${n.status}`);
    if (n.status !== 'verified') assert.ok(n.remaining && n.remaining.length > 20, `${id}: must state what remains to be checked`);
    for (const key of Object.keys(n.locators || {})) {
      assert.ok((n.sources || []).includes(key), `${id}: locator for ${key} which is not among its sources`);
    }
  }
});

test('every note cites a known source or is labelled a reconstruction', () => {
  const notes = Object.entries(setup.notes || {});
  assert.ok(notes.length >= 12);
  for (const [id, n] of notes) {
    assert.ok(n.title && n.date && n.body, `incomplete note ${id}`);
    if (n.reconstruction) {
      assert.match(n.body, /reconstruction/i, `${id} must say it is a reconstruction`);
    } else {
      assert.ok(n.sources && n.sources.length, `${id} has no sources`);
      for (const s of n.sources) assert.ok(s in setup.sources, `${id} cites unknown source ${s}`);
    }
  }
});

test('every <<ru>>, <<note>>, <<clue>> id used in passages exists', () => {
  const missing = [
    ...macroArgs(allText, 'ru').filter((id) => !(id in setup.glossary)).map((id) => `ru:${id}`),
    ...macroArgs(allText, 'note').filter((id) => !(id in setup.notes)).map((id) => `note:${id}`),
    ...macroArgs(allText, 'clue').filter((id) => !(id in setup.clues)).map((id) => `clue:${id}`),
  ];
  assert.deepEqual(missing, []);
});

test('documents that have passages are tagged document', () => {
  for (const [id, d] of Object.entries(setup.documents || {})) {
    assert.ok(d.title && d.passage && d.classification, `incomplete document ${id}`);
    const p = passages.get(d.passage);
    if (p) assert.ok(p.tags.includes('document'), `${d.passage} not tagged document`);
  }
});

test('every registry docId and required clue exists', () => {
  for (const e of setup.registry) {
    if (e.docId) assert.ok(e.docId in setup.documents, `${e.id} -> unknown doc ${e.docId}`);
    for (const c of e.requiresClues || []) assert.ok(c in setup.clues, `${e.id} -> unknown clue ${c}`);
  }
});

test('every document has a passage tagged document', () => {
  for (const [id, d] of Object.entries(setup.documents)) {
    const p = passages.get(d.passage);
    assert.ok(p, `${id}: missing passage ${d.passage}`);
    assert.ok(p.tags.includes('document'), `${d.passage} not tagged document`);
  }
});

test('all four endings are complete; no placeholder cards remain', () => {
  for (const name of ['Epilogue_Survivor', 'Epilogue_Witness', 'Epilogue_Loyalist', 'Scapegoat_Questioning', 'Epilogue_Scapegoat']) {
    const s = passages.get(name);
    assert.ok(s && s.tags.includes('ending'), `${name} is a complete ending passage`);
    assert.doesNotMatch(s.text, /stub-flag|Branch in development|in development/);
  }
  assert.deepEqual([...passages.values()].filter((p) => p.tags.includes('stub')).map((p) => p.name), [], 'no stub cards');
  for (const name of ['Stub_Witness', 'Stub_Loyalist', 'Stub_Scapegoat']) assert.ok(!passages.has(name), `${name} is gone`);
});

test('macro expressions use backticks, not bare parentheses (SugarCube 2.30)', () => {
  const bad = [...passages.values()].filter((p) => /<<(goto|include|link|button)\s+\(/.test(p.text)).map((p) => p.name);
  assert.deepEqual(bad, []);
});

// ---- Phase 1 stabilization (December 2026) ----
test('every clue is placed in at least one passage', () => {
  const placed = new Set(macroArgs(allText, 'clue'));
  const unplaced = Object.keys(setup.clues).filter((id) => !placed.has(id));
  assert.deepEqual(unplaced, []);
});

test('ГКЧП has its own glossary entry and is not glossed as "state of emergency"', () => {
  assert.ok(setup.glossary.gkchp, 'gkchp glossary entry');
  assert.equal(setup.glossary.gkchp.ru, 'ГКЧП');
  assert.match(setup.glossary.gkchp.en, /State Committee/);
  assert.doesNotMatch(allText, /<<ru\s+"chp"\s+"ГКЧП">>/);
});

test('Russian in dialogue and choice labels is glossed with <<ru>>', () => {
  // The packet code 7/С is an identifier, not a Russian word.
  const strip = (s) => s.replace(/<<ru\s+(?:"[^"]*"|'[^']*')(?:\s+(?:"[^"]*"|'[^']*'))?>>/g, '').replace(/\d+\/С/g, '');
  const bad = [];
  for (const p of passages.values()) {
    for (const m of p.text.matchAll(/<p class="say">([\s\S]*?)<\/p>/g)) {
      if (/[А-Яа-яЁё]/.test(strip(m[1]))) bad.push(`${p.name}: say "${m[1].slice(0, 40)}"`);
    }
    for (const m of p.text.matchAll(/<<link\s+"((?:[^"\\]|\\.)*)"/g)) {
      if (/[А-Яа-яЁё]/.test(strip(m[1]))) bad.push(`${p.name}: link "${m[1].slice(0, 40)}"`);
    }
  }
  assert.deepEqual(bad, []);
});

test('passages that mention Packet 7/С after Act I distinguish the original from a carbon copy', () => {
  for (const name of ['A2_Archive', 'A3_Order', 'Epilogue_Survivor']) {
    const p = passages.get(name);
    assert.match(p.text, /setup\.packetHeld\(State\.variables\) is "copy"/, `${name} must branch on the carbon copy`);
    assert.match(p.text, /carbon copy/i, `${name} must mention the carbon copy`);
  }
});

test('the desk has a skip link to the story text', () => {
  const ui = passages.get('StoryInterface').text;
  assert.match(ui, /class="skip-link"/);
  assert.doesNotMatch(ui, /id="passages"[^>]*aria-live/, 'the passage area should not be a live region');
});

// ---- Onboarding (Phase 2): briefing and How to play ----
import fs from 'node:fs';

test('New game opens the briefing, which leads into the Prologue', () => {
  const start = passages.get('Start').text;
  assert.match(start, /<<link "New game">>[^]*?<<goto "Briefing">>/);
  assert.doesNotMatch(start, /<<goto "Prologue_Bulletin">>/, 'New game should not skip the briefing');
  const briefing = passages.get('Briefing');
  assert.ok(briefing.tags.includes('briefing'));
  assert.ok([...linksOf(briefing.text)].includes('Prologue_Bulletin'));
});

test('How to play is offered on the title screen, in the briefing and on the desk bar', () => {
  for (const name of ['Start', 'Briefing', 'PanelBar']) {
    assert.match(passages.get(name).text, /<<link "[^"]*[Hh]ow to play[^"]*">><<run setup\.openManual\(\)>><<\/link>>/, name);
  }
  assert.ok(passages.get('HowToPlay').tags.includes('manual'));
});

test('the instructions are read-only: no macros that change state or navigate', () => {
  const text = passages.get('HowToPlay').text;
  const bad = text.match(/<<\s*(set|unset|run|script|ru|clue|note|goto|link|button|include|addclass|remember)\b|\[\[|State\.|\$[A-Za-z_]/g);
  assert.equal(bad, null, `state-changing or navigating markup in HowToPlay: ${bad}`);
  // openManual shows a dialog; it must not navigate or touch the story state.
  const cfg = fs.readFileSync(path.join(SRC, 'scripts/ui/config.js'), 'utf8');
  const body = cfg.match(/setup\.openManual = function \(\) \{([^]*?)\n\t\};/)[1];
  assert.match(body, /Dialog\.open\(\)/);
  assert.doesNotMatch(body, /Engine\.|State\.|Save\./);
});

test('the briefing and instructions are never autosaved', () => {
  const cfg = fs.readFileSync(path.join(SRC, 'scripts/ui/config.js'), 'utf8');
  const list = cfg.match(/Config\.saves\.autosave = \[([^\]]*)\]/)[1];
  assert.doesNotMatch(list, /briefing|manual/);
});

test('How to play explains every desk instrument and mechanic', () => {
  const text = passages.get('HowToPlay').text;
  const topics = ['In-tray', 'Desk drawer', 'Registry terminal', 'Telephone', 'Notebook', 'Dictionary',
    'Historical notes', 'Save / Load', 'Decisions', 'registry key', 'access restricted', 'No Russian is needed'];
  for (const t of topics) assert.ok(text.includes(t), `missing topic: ${t}`);
});

test('the briefing establishes the premise without spoilers', () => {
  const text = passages.get('Briefing').text;
  for (const t of ['Andrei Nikolaevich', 'August 1991', 'Moscow', 'Referent', 'Union Treaty', 'registry', 'choices'])
    assert.ok(text.includes(t), `briefing should mention ${t}`);
  for (const text2 of [text, passages.get('HowToPlay').text]) {
    assert.doesNotMatch(text2, /7\/С|7\/C|Packet|coup|ГКЧП|State Committee|Rudin|Belova|Zaitsev|Markova|Witness|Loyalist|Scapegoat|Survivor|19 August/);
  }
});

// ---- Ending architecture (Phase 3) ----
test('no story passage links straight to an ending; A3_Exit resolves them all', () => {
  const endings = new Set(Object.values(setup.ENDINGS));
  for (const name of endings) assert.ok(passages.has(name), `ending passage ${name} exists`);
  const direct = [];
  for (const p of passages.values()) {
    if (p.tags.includes('stub') || p.tags.includes('ending')) continue;
    for (const t of linksOf(p.text)) if (endings.has(t)) direct.push(`${p.name} -> ${t}`);
  }
  assert.deepEqual(direct, []);
  assert.equal((passages.get('A3_Exit').text.match(/<<goto `setup\.endingPassage\(State\.variables\)`>>/g) || []).length, 2);
});

test('major decisions go through the decision helpers', () => {
  const uses = (name, call) => assert.match(passages.get(name).text, new RegExp(`setup\\.${call}\\(`), `${name} uses ${call}`);
  uses('A1_Evening', 'decideFiling');
  uses('A2_Archive', 'decideRoute');
  uses('A3_Order', 'decideFinal');
  for (const name of ['A1_Evening', 'A2_Archive', 'A3_Order']) {
    assert.doesNotMatch(passages.get(name).text, /finalDecision to|setDoc\(State\.variables, "d4"/, `${name} sets packet state inline`);
  }
});

test('no route placeholder scenes remain', () => {
  for (const name of ['A2_Press', 'A2_Rudin']) {
    assert.ok(!passages.get(name).tags.includes('placeholder'), `${name} is written`);
    assert.doesNotMatch(passages.get(name).text, /Route in development/);
  }
  assert.deepEqual([...passages.values()].filter((p) => p.tags.includes('placeholder')).map((p) => p.name), []);
});

test('every story flag is documented in setup.FLAGS', () => {
  const fs2 = fs.readdirSync(path.join(SRC, 'scripts', 'logic')).map((f) => fs.readFileSync(path.join(SRC, 'scripts', 'logic', f), 'utf8')).join('\n');
  const used = new Set([...(allText + fs2).matchAll(/flags\.([A-Za-z0-9]+)/g)].map((m) => m[1]));
  const unknown = [...used].filter((f) => !(f in setup.FLAGS));
  assert.deepEqual(unknown, []);
});

test('every <<unavailable>> reason has explanation text', () => {
  for (const id of Object.keys(setup.choiceNotes)) assert.ok(setup.choiceNotes[id].length > 20);
  assert.match(allText, /<<unavailable /);
});

test('the Scapegoat card does not show exposure numbers', () => {
  for (const name of ['Scapegoat_Questioning', 'Epilogue_Scapegoat']) {
    const card = passages.get(name).text;
    assert.doesNotMatch(card, /\$exposure|EXPOSURE_THRESHOLD|threshold|exposure/i);
  }
});

test('the invalid-state page offers a way back', () => {
  const p = passages.get('Ending_Unresolved');
  assert.ok(p && !p.tags.includes('ending') && !p.tags.includes('stub'));
  assert.ok(linksOf(p.text).includes('A3_Order'));
});

// ---- Phase 4 ----
test('no passage shows trust, alignment or exposure as numbers', () => {
  // SugarCube prints a variable through <<print>> or as a bare $variable in the text.
  const shows = (text) => /<<print\s[^>]*(\$trust|\$pulls|\$exposure|EXPOSURE_THRESHOLD)/.test(text)
    || /\$(trust|pulls|exposure)\b/.test(text.replace(/<<[^>]*>>/g, ''));
  assert.equal(shows('Exposure: $exposure'), true, 'self-check');
  assert.equal(shows('<<if $exposure gte 5>>x<</if>>'), false, 'self-check');
  assert.deepEqual([...passages.values()].filter((p) => shows(p.text)).map((p) => p.name), []);
});

test('Act I always offers a way to the packet that needs no clue and no ally', () => {
  const desk = passages.get('A1_Desk').text;
  assert.match(desk, /setup\.signForPacket\(State\.variables\)/);
  assert.match(desk, /_access\.sign/);
});

test('the Notebook describes people and state of mind in words', () => {
  const nb = passages.get('Notebook').text;
  assert.match(nb, /setup\.peopleNotes\(State\.variables\)/);
  assert.match(nb, /setup\.stateOfMind\(State\.variables\)/);
});

// ---- Final corrections (December 2026) ----
test('glossary tooltips annotate Russian text only: English display text is plain', () => {
  const macros = fs.readFileSync(path.join(SRC, 'scripts/ui/macros.js'), 'utf8');
  const body = macros.slice(macros.indexOf("Macro.add('ru'"), macros.indexOf("Macro.add('note'"));
  assert.match(body, /pushOnce\(State\.variables\.glossary, id\);[^]*?if \(!\/\[Ѐ-ӿ\]\/\.test\(shown\)\) \{\s*\$\(this\.output\)\.append\(document\.createTextNode\(shown\)\);\s*return;/,
    'non-Cyrillic display text is plain text, and the term is still added to the Dictionary first');
  // Every <<ru>> without display text shows the glossary's Cyrillic, so it stays annotated.
  for (const [id, g] of Object.entries(setup.glossary)) assert.match(g.ru, /[А-Яа-яЁё]/, id);
});

test('bibliography and note links point at the exact URL, without the citation’s closing punctuation', () => {
  // SugarCube's automatic linking used to include the Chicago citation's final full stop
  // in the address ("…/doc/590."), which many sites answer with "not found".
  let links = 0;
  for (const key of Object.keys(setup.sources)) {
    const html = setup.citationHTML(key);
    const hrefs = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(hrefs.length, (setup.sources[key].chicago.match(/https?:\/\/[^\s<>"]+/g) || []).length, `${key}: every URL is a link`);
    for (const h of hrefs) {
      links++;
      assert.doesNotMatch(h, /[.,;:]$/, `${key}: ${h}`);
      assert.match(html, new RegExp(`>${h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</a>`), `${key}: link text is the URL itself`);
    }
    assert.doesNotMatch(html, /<a [^>]*>[^<]*<a /, `${key}: no nested links`);
  }
  assert.ok(links >= 20, `${links} links`);
  // The Bibliography inserts citations without SugarCube's auto-linking, and so do the notes.
  const bib = passages.get('Bibliography').text;
  assert.doesNotMatch(bib, /<<print setup\.sources\[_k\]\.chicago>>/);
  assert.equal((bib.match(/<<citation _k>>/g) || []).length, 3);
  assert.match(fs.readFileSync(path.join(SRC, 'scripts/ui/macros.js'), 'utf8'), /setup\.citationHTML\(key\)/);
});
