// Logic-level path simulator. It reads the real Twee passages and interprets the
// parts that decide the story's course: <<set>>, <<run>>, <<if>>/<<elseif>>/<<else>>,
// choice links (<<link>>, [[...]]) and <<goto>>, with the real setup.* game logic.
// It does not render HTML or run SugarCube, so it is no substitute for playing in a
// browser; it explores every combination of story choices to check the ending logic.
//
// Player models (deliberately simple and documented; see createSimulator):
//  - all follow only links written in story passages (not the desk's side panels);
//  - the thorough player reads each document it opens, marks every key phrase and,
//    at the terminal, searches every registry key once, then returns;
//  - less attentive players mark no phrases and search only the packet number, or
//    never open the terminal at all.
import { createHash } from 'node:crypto';
import { parseTwee } from './twee.mjs';
import { loadSetup } from './load-setup.mjs';

// SugarCube's Array extensions used in passages.
for (const [name, fn] of Object.entries({
  pushUnique(x) { if (!this.includes(x)) this.push(x); return this.length; },
  delete(x) { const i = this.indexOf(x); if (i !== -1) this.splice(i, 1); return this; },
})) {
  if (!Array.prototype[name]) Object.defineProperty(Array.prototype, name, { value: fn, configurable: true });
}

const CONTAINERS = new Set(['if', 'link', 'button', 'clue', 'capture', 'for', 'nobr', 'silently']);
const MACRO = /<<(\/?)([A-Za-z][\w-]*)((?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|[^>"'`]|>(?!>))*)>>/g;

/** Parse passage text into a tree of {type:'text'} and {type:'macro', name, args, children|clauses}. */
export function parseMacros(text) {
  const root = { children: [] };
  const stack = [root];
  let last = 0;
  for (const m of text.matchAll(MACRO)) {
    const top = stack[stack.length - 1];
    if (m.index > last) top.children.push({ type: 'text', text: text.slice(last, m.index) });
    last = m.index + m[0].length;
    const [, close, name, args] = m;
    if (close) {
      if (top.name !== name) throw new Error(`unbalanced <</${name}>>`);
      stack.pop();
    } else if (name === 'elseif' || name === 'else') {
      top.clauses.push({ cond: name === 'else' ? 'true' : args.trim(), children: [] });
      top.children = top.clauses[top.clauses.length - 1].children;
    } else if (CONTAINERS.has(name)) {
      const node = { type: 'macro', name, args: args.trim(), children: [] };
      if (name === 'if') { node.clauses = [{ cond: node.args, children: node.children }]; }
      top.children.push(node);
      stack.push(node);
    } else {
      top.children.push({ type: 'macro', name, args: args.trim() });
    }
  }
  if (stack.length !== 1) throw new Error(`unclosed <<${stack[stack.length - 1].name}>>`);
  if (last < text.length) root.children.push({ type: 'text', text: text.slice(last) });
  return root.children;
}

// TwineScript → JavaScript, leaving string literals alone.
const OPS = [[/\bisnot\b/g, '!=='], [/\bis\b/g, '==='], [/\beq\b/g, '=='], [/\bneq\b/g, '!='],
  [/\bgte\b/g, '>='], [/\bgt\b/g, '>'], [/\blte\b/g, '<='], [/\blt\b/g, '<'],
  [/\band\b/g, '&&'], [/\bor\b/g, '||'], [/\bnot\b/g, '!'], [/\bto\b/g, '='],
  [/\$(\w)/g, 'State.variables.$1'], [/(^|[^\w.$])_(\w)/g, '$1temp._$2']];
function toJS(src) {
  return src.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`)/).map((part, i) => {
    if (i % 2 === 1) return part[0] === '`' ? `(${toJS(part.slice(1, -1))})` : part;
    return OPS.reduce((s, [re, r]) => s.replace(re, r), part);
  }).join('');
}

/** Split macro arguments: quoted strings, backtick expressions, or bare words. */
function splitArgs(args) {
  return [...args.matchAll(/"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|`([^`]*)`|(\S+)/g)]
    .map((m) => (m[1] ?? m[2]) !== undefined ? { str: m[1] ?? m[2] } : m[3] !== undefined ? { expr: m[3] } : { expr: m[4] });
}

/**
 * @param model player model: marksClues (mark every key phrase in documents read),
 *   terminal: 'all' (search every registry key) | 'packet' (only the packet number)
 *   | 'never' (never open the terminal).
 */
export function createSimulator(model = { marksClues: true, terminal: 'all' }) {
  const passages = parseTwee(new URL('../../src', import.meta.url).pathname);
  const setup = loadSetup();
  setup.openManual = () => {}; // browser-only dialog; does not navigate
  // Browser-only training exercise (Phase 14): it runs on a separate, unsaved state and
  // returns the player to the same passage, so for the story it is a no-op.
  setup.startTutorial = () => {};
  setup.tutorialRecommended = () => true;
  setup.openGallery = () => {}; // browser-only dialog (Phase 16); does not navigate
  const trees = new Map();
  const fnCache = new Map();
  const tree = (name) => {
    if (!trees.has(name)) trees.set(name, parseMacros(passages.get(name).text));
    return trees.get(name);
  };
  const Save = { autosave: { ok: () => false, has: () => false } };
  const UI = { saves: () => {}, settings: () => {} }; // browser-only dialogs; they do not navigate
  function run(js, v, temp) {
    if (!fnCache.has(js)) fnCache.set(js, new Function('State', 'setup', 'temp', 'Save', 'UI', `return (${js});`));
    return fnCache.get(js)({ variables: v }, setup, temp, Save, UI);
  }
  function stmt(js, v, temp) {
    if (!fnCache.has('s:' + js)) fnCache.set('s:' + js, new Function('State', 'setup', 'temp', 'Save', 'UI', js + ';'));
    return fnCache.get('s:' + js)({ variables: v }, setup, temp, Save, UI);
  }
  const argValue = (a, v, temp) => (a.str !== undefined ? a.str : run(toJS(a.expr), v, temp));

  /** Execute nodes; collect choices (in passage mode) or a goto target (in link mode). */
  function exec(nodes, v, temp, out) {
    for (const n of nodes) {
      if (out.goto) return;
      if (n.type === 'text') {
        if (out.text) out.text.push(n.text);
        if (out.choices) {
          for (const m of n.text.matchAll(/\[\[([^\]]+)\]\]/g)) {
            const inner = m[1];
            const target = inner.includes('|') ? inner.slice(inner.lastIndexOf('|') + 1) : inner;
            out.choices.push({ label: inner.split('|')[0], target: target.trim(), body: [] });
          }
        }
        continue;
      }
      switch (n.name) {
        case 'set': stmt(toJS(n.args), v, temp); break;
        case 'run': stmt(toJS(n.args), v, temp); break;
        case 'goto': out.goto = argValue(splitArgs(n.args)[0], v, temp); return;
        case 'if': {
          const clause = n.clauses.find((c) => run(toJS(c.cond), v, temp));
          if (clause) exec(clause.children, v, temp, out);
          break;
        }
        case 'link': case 'button': {
          if (!out.choices) break;
          const [label, target] = splitArgs(n.args);
          out.choices.push({ label: argValue(label, v, temp), target: target && argValue(target, v, temp), body: n.children });
          break;
        }
        case 'returnlink':
          if (out.choices) out.choices.push({ label: 'return', target: v.returnTo || 'Start', body: [] });
          break;
        case 'unavailable':
          if (out.choices) {
            const [label, reason] = splitArgs(n.args);
            out.unavailable.push({ label: argValue(label, v, temp), reason: argValue(reason, v, temp) });
          }
          break;
        default:
          if (n.children) exec(n.children, v, temp, out); // clue, capture, nobr…
      }
    }
  }

  /** Arrive at a passage: the :passagestart bookkeeping, then the document/terminal player model. */
  function arrive(name, v) {
    const p = passages.get(name);
    if (!p) throw new Error(`no passage "${name}"`);
    if (!p.tags.includes('academic')) v.backTo = name;
    if (p.tags.includes('scene')) v.returnTo = name;
    if (p.tags.includes('document')) {
      for (const [id, d] of Object.entries(setup.documents)) if (d.passage === name) setup.setDoc(v, id, 'seen');
      if (model.marksClues) for (const m of p.text.matchAll(/<<clue\s+"([^"]+)"/g)) setup.markClue(v, m[1]);
    }
    if (p.tags.includes('terminal')) {
      const records = model.terminal === 'packet' ? setup.registry.filter((r) => r.id === 'r-7s') : setup.registry;
      for (const rec of records) {
        const r = setup.searchRegistry(rec.keys[0], v);
        if (r.docId && !v.tray.includes(r.docId) && !v.kept.includes(r.docId)) v.tray.push(r.docId);
      }
    }
  }

  /** The state after entering a passage and its available choices. */
  function view(name, v) {
    const out = { choices: [], unavailable: [] };
    exec(tree(name), v, {}, out);
    return out;
  }

  /** The passage's prose for state `v`: the text of the branches taken, without markup
   *  (macros, tags and link bodies are left out). For checking conditional narrative. */
  function render(name, v) {
    const out = { choices: [], unavailable: [], text: [] };
    exec(tree(name), structuredClone(v), {}, out);
    return out.text.join('').replace(/<[^>]+>/g, ' ').replace(/\[\[[^\]]*\]\]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /** Take a choice from a passage: returns [nextPassage, nextState] or null if it does not navigate. */
  function take(choice, v) {
    const next = structuredClone(v);
    const out = {};
    exec(choice.body, next, {}, out);
    const target = out.goto || choice.target;
    if (!target) return null;
    arrive(target, next);
    return [target, next];
  }

  const isEnding = (name) => passages.get(name).tags.some((t) => t === 'ending' || t === 'stub');

  /**
   * Explore every combination of story choices from `start` (state `v`, already arrived).
   * Returns { endings: [{passage, v, path}], stuck: [{passage, path}], states }.
   * `stuck` lists every state from which no ending can be reached (dead ends and
   * loops alike). States are de-duplicated ignoring variables no condition reads.
   */
  function explore(start, v, { ignore = ['glossary', 'notesSeen', 'backTo', 'time', 'date'], limit = 3000000, onVisit } = {}) {
    // Compact bookkeeping (Phase 6): states are numbered, and each is stored as its
    // passage, its first parent and the label of the choice that reached it (labels
    // are interned). Edges are two flat integer lists. Nothing is pruned: every state
    // and every choice is still explored.
    const ids = new Map(); // state key (sha1) -> id
    const nameOf = []; const parentOf = []; const labelOf = [];
    const labelIds = new Map(); const labels = [];
    const intern = (s) => { let i = labelIds.get(s); if (i === undefined) { i = labels.length; labels.push(s); labelIds.set(s, i); } return i; };
    const edgeFrom = []; const edgeTo = [];
    const endings = [];
    const keyOf = (name, state) => createHash('sha1')
      .update(name + JSON.stringify(state, (k, val) => (ignore.includes(k) ? undefined : val))).digest('base64');
    const pathOf = (id) => {
      const out = [];
      for (let i = id; i !== -1; i = parentOf[i]) out.push(labels[labelOf[i]]);
      return out.reverse();
    };
    const stack = [{ name: start, v, parent: -1, label: start }];
    while (stack.length) {
      const { name, v: state, parent, label } = stack.pop();
      const key = keyOf(name, state);
      let id = ids.get(key);
      const seen = id !== undefined;
      if (!seen) {
        id = nameOf.length;
        ids.set(key, id);
        nameOf.push(intern(name)); parentOf.push(parent); labelOf.push(intern(label));
        if (id >= limit) throw new Error('state limit exceeded');
      }
      if (parent !== -1) { edgeFrom.push(parent); edgeTo.push(id); }
      if (seen) continue;
      const live = structuredClone(state);
      const shown = view(name, live);
      if (onVisit) onVisit(name, live, shown);
      if (isEnding(name)) {
        // Keep the ending's state without the variables that never distinguish states
        // (they are ignored for de-duplication too, and no assertion reads them).
        for (const k of ignore) delete live[k];
        endings.push({ passage: name, v: live, id });
        continue;
      }
      for (const c of shown.choices) {
        if (model.terminal === 'never' && c.target === 'Terminal') continue;
        const step = take(c, live);
        if (!step || step[0] === 'Start') continue; // non-navigating, or leaving for the title
        stack.push({ name: step[0], v: step[1], parent: id, label: `${c.label} → ${step[0]}` });
      }
    }
    // Which states can still reach an ending? Walk the graph backwards from the endings
    // (reverse adjacency in compressed form: parents of node i are in rev[start[i]..start[i+1])).
    const n = nameOf.length;
    const start_ = new Int32Array(n + 1);
    for (const t of edgeTo) start_[t + 1]++;
    for (let i = 0; i < n; i++) start_[i + 1] += start_[i];
    const rev = new Int32Array(edgeTo.length);
    const fill = start_.slice(0, n);
    for (let e = 0; e < edgeTo.length; e++) rev[fill[edgeTo[e]]++] = edgeFrom[e];
    const canEnd = new Uint8Array(n);
    const queue = endings.map((e) => e.id);
    for (const i of queue) canEnd[i] = 1;
    while (queue.length) {
      const i = queue.pop();
      for (let k = start_[i]; k < start_[i + 1]; k++) { const p = rev[k]; if (!canEnd[p]) { canEnd[p] = 1; queue.push(p); } }
    }
    const stuck = [];
    for (let i = 0; i < n; i++) if (!canEnd[i]) stuck.push({ passage: labels[nameOf[i]], path: pathOf(i) });
    for (const e of endings) Object.defineProperty(e, 'path', { get: () => pathOf(e.id) });
    return { endings, stuck, states: n };
  }

  /** A fresh game that has just clicked "New game" on the title screen. */
  function newGame() {
    const v = structuredClone(setup.newGame());
    arrive('Start', v);
    const start = view('Start', v).choices.find((c) => c.label === 'New game');
    return take(start, v);
  }

  return { passages, setup, view, take, arrive, explore, newGame, isEnding, render };
}
