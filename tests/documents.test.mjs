// Documents and Russian (Phases 8–9): the four optional documents, the Packet 7/С
// inventory, the clarification scenes, and the expanded glossary. Logic-level checks
// over the real passages (tests/helpers/simulate.mjs), not a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSimulator } from './helpers/simulate.mjs';

const sim = createSimulator();
const { setup, passages } = sim;
const NEW = { d6: 'D6_AccessList', d7: 'D7_Instruction', d8: 'D8_DutyLog', d9: 'D9_Memo' };
const all = [...passages.values()].map((p) => p.text).join('\n');

/** A fresh state arriving at `name` (passage code run, as in the game). */
function at(name, extra = () => {}) {
  const v = structuredClone(setup.newGame());
  extra(v);
  sim.arrive(name, v);
  sim.view(name, v);
  return v;
}

test('the four new documents exist, are labelled fictional, and can always be closed', () => {
  for (const [id, passage] of Object.entries(NEW)) {
    const d = setup.documents[id];
    assert.ok(d && d.passage === passage && d.title && d.ru && d.date, id);
    const p = passages.get(passage);
    assert.ok(p.tags.includes('document'), `${passage} tagged document`);
    assert.match(p.text, /<<returnlink>>/, `${passage} has a way back`);
    assert.match(p.text, /Fictional document created for this game/, `${passage} says it is fictional`);
    assert.doesNotMatch(p.text, /<<clue /, 'no new clues: the terminal and its rules are unchanged');
  }
});

test('each new document arrives in the in-tray at its point in the story, on every route', () => {
  const a1 = at('A1_Briefing');
  assert.ok(['d3', 'd6', 'd7'].every((d) => a1.tray.includes(d)));
  assert.ok(at('A2_Archive').tray.includes('d8'));
  assert.ok(at('A3_Order').tray.includes('d9'));
  const again = at('A3_Order'); sim.view('A3_Order', again);
  assert.equal(again.tray.filter((d) => d === 'd9').length, 1, 'delivered once, even when the scene is revisited');
});

test('the new documents are optional: no story passage requires them', () => {
  for (const passage of Object.values(NEW)) {
    const linking = [...passages.values()].filter((p) => !p.tags.includes('document') && p.text.includes(`|${passage}]]`) || p.text.includes(`"${passage}"`));
    assert.deepEqual(linking.map((p) => p.name), [], `${passage} is reached from the tray only`);
  }
  for (const id of Object.keys(NEW)) {
    assert.doesNotMatch(all.replace(/<<run [^>]*pushUnique\("d\d"\)[^>]*>>/g, ''), new RegExp(`docs\\.${id}\\b`), `nothing reads whether ${id} was read`);
  }
});

test('reading a new document leads back to the scene it was opened from', () => {
  const v = at('A1_Desk', (x) => { x.act = 'act1'; });
  for (const passage of [NEW.d6, NEW.d7]) {
    const w = structuredClone(v);
    sim.arrive(passage, w);
    const back = sim.view(passage, w).choices.find((c) => c.label === 'return');
    assert.equal(back.target, 'A1_Desk');
  }
});

test('the duty officer\'s log records only the calls that happened', () => {
  const base = sim.render(NEW.d8, at('A2_Archive'));
  assert.match(base, /13:41/);
  assert.doesNotMatch(base, /13:55|16:21/);
  const reported = sim.render(NEW.d8, at('A2_Archive', (v) => { v.flags.reportedBelova = true; }));
  assert.match(reported, /Referent Volkov reported the above call/);
  const met = sim.render(NEW.d8, at('A2_Archive', (v) => { v.flags.markovaContact = true; }));
  assert.match(met, /16:21.*Four minutes/);
  const refused = sim.render(NEW.d8, at('A2_Archive', (v) => { v.flags.markovaRefused = true; }));
  assert.match(refused, /16:21.*Under one minute/);
});

test('Packet 7/С explains itself: inventory, missing appendix, and why the original matters', () => {
  const t = passages.get('D4_List').text;
  assert.match(t, /<<ru "opis" "Опись">>/);
  assert.match(t, /Appendix 2: persons requiring “special attention” · <em>not in the packet<\/em>/);
  assert.match(t, /Why this packet matters/);
  assert.match(t, /five days before the State Committee announced itself/);
  assert.match(t, /a carbon copy is only as good as the word of the person who typed it/);
});

test('the briefing explains the Kremlin files without spoilers', () => {
  const b = passages.get('Briefing').text;
  assert.match(b, /people say “the Kremlin” when they mean the Soviet leadership/);
  assert.match(b, /issued only against a signature/);
  assert.match(b, /your name follows every one you touch/);
});

test('clarification scenes explain and change nothing', () => {
  for (const [from, label, scene] of [['P_Terminal_Hint', /What is box twelve/, 'P_Box_Twelve'], ['A2_Archive', /Why does everyone want box twelve/, 'A2_Archive_Ask']]) {
    const v = at(from, (x) => { x.act = from.startsWith('A2') ? 'act2' : 'prologue'; setup.setDoc(x, 'd4', 'seen'); setup.movePacket(x, 'original', 'concealed'); });
    const c = sim.view(from, structuredClone(v)).choices.find((x) => label.test(x.label));
    assert.ok(c, `${from} offers ${label}`);
    const [n, w] = sim.take(c, structuredClone(v));
    assert.equal(n, scene);
    const back = sim.view(scene, structuredClone(w)).choices[0];
    const [n2, w2] = sim.take(back, structuredClone(w));
    assert.equal(n2, from);
    assert.equal(JSON.stringify(w2), JSON.stringify(v), `${scene} changes no state`);
  }
  const z = sim.render('A2_Archive_Ask', at('A2_Archive'));
  assert.match(z, /On Monday a paper like that was an order/);
  assert.match(z, /The original has a registration number/);
  assert.match(sim.render('P_Box_Twelve', at('P_Terminal_Hint')), /every signature stays in the register/);
});

// ---- Russian ----
test('the glossary has 57 entries, each well formed', () => {
  const g = setup.glossary;
  assert.equal(Object.keys(g).length, 57);
  for (const [id, e] of Object.entries(g)) {
    assert.ok(/[А-яЁё]/.test(e.ru), `${id}: Cyrillic`);
    assert.ok(e.translit && /^[A-Za-z' ,“”\-()]+$/.test(e.translit.replace(/said “[^”]*”/, '')), `${id}: transliteration`);
    assert.ok(e.en && e.en.length > 1, `${id}: English`);
    if (e.stress) {
      assert.equal(e.stress.replace(/́/g, ''), e.ru, `${id}: stressed form spells the same word`);
      assert.ok(/́/.test(e.stress), `${id}: stress mark present`);
    }
  }
});

test('every new term is used in the game, and every term used is in the glossary', () => {
  const used = new Set([...all.matchAll(/<<ru ["']([^"']+)["']/g)].map((m) => m[1]));
  for (const id of ['dopusk', 'opis', 'pod-raspisku', 'kopirka', 'rasporyazhenie', 'dezhurny', 'zhurnal', 'telefonogramma',
    'sluzhebnaya-zapiska', 'sektor', 'zaveduyushchy', 'allo', 'slushayu', 'tovarishch', 'dokument']) {
    assert.ok(used.has(id), `${id} is used`);
  }
  for (const id of used) assert.ok(setup.glossary[id], `unknown term ${id}`);
});

test('Russian in the new passages always comes with a translation', () => {
  for (const name of [...Object.values(NEW), 'P_Box_Twelve', 'A2_Archive_Ask']) {
    const text = passages.get(name).text
      .replace(/<<ru [^>]*>>/g, '')
      .replace(/<span class="(?:doc-org|stamp[^"]*)" lang="ru">[^<]*<\/span>/g, '')
      .replace(/<span class="margin-note" lang="ru">[^<]*<\/span>/g, '')
      .replace(/<p class="margin-note" lang="ru">[^<]*<\/p>/g, '');
    const bare = [...text.matchAll(/[А-яЁё][А-яЁё .,№-]*/g)].map((m) => m[0].trim()).filter(Boolean);
    // The only Cyrillic left outside the glossary, headings and signatures is the end of
    // the heading “Распоряжение по сектору”, which is translated beside it.
    assert.deepEqual(bare.filter((s) => s !== 'по сектору'), [], `${name}: untranslated Russian`);
  }
  assert.match(passages.get('D9_Memo').text, /“Read\. G\. R\.”/, 'handwriting is translated');
});

test('conditional table rows do not break the table (no line break inside <<if>> before <tr>)', () => {
  for (const p of passages.values()) assert.doesNotMatch(p.text, /<<if [^>]*>>\n<tr/, p.name);
});
