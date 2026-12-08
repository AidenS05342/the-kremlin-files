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
  const trees = new Map();
  const fnCache = new Map();
  const tree = (name) => {
    if (!trees.has(name)) trees.set(name, parseMacros(passages.get(name).text));
    return trees.get(name);
  };
  const Save = { autosave: { ok: () => false, has: () => false } };
  const UI = { saves: () => {} }; // browser-only dialogs; they do not navigate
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
    const nodes = new Map(); // key -> { name, parent, label, children }
    const endings = [];
    const keyOf = (name, state) => createHash('sha1')
      .update(name + JSON.stringify(state, (k, val) => (ignore.includes(k) ? undefined : val))).digest('base64');
    const pathOf = (key) => {
      const out = [];
      for (let k = key; k; k = nodes.get(k).parent) out.push(nodes.get(k).label);
      return out.reverse();
    };
    const stack = [{ name: start, v, parent: null, label: start }];
    while (stack.length) {
      const { name, v: state, parent, label } = stack.pop();
      const key = keyOf(name, state);
      if (parent) nodes.get(parent).children.push(key);
      if (nodes.has(key)) continue;
      nodes.set(key, { name, parent, label, children: [] });
      if (nodes.size > limit) throw new Error('state limit exceeded');
      const live = structuredClone(state);
      const shown = view(name, live);
      if (onVisit) onVisit(name, live, shown);
      if (isEnding(name)) { endings.push({ passage: name, v: live, key }); continue; }
      for (const c of shown.choices) {
        if (model.terminal === 'never' && c.target === 'Terminal') continue;
        const step = take(c, live);
        if (!step || step[0] === 'Start') continue; // non-navigating, or leaving for the title
        stack.push({ name: step[0], v: step[1], parent: key, label: `${c.label} → ${step[0]}` });
      }
    }
    // Which states can still reach an ending? Walk the graph backwards from the endings.
    const parents = new Map();
    for (const [k, n] of nodes) for (const c of n.children) (parents.get(c) || parents.set(c, []).get(c)).push(k);
    const canEnd = new Set(endings.map((e) => e.key));
    const queue = [...canEnd];
    while (queue.length) for (const p of parents.get(queue.pop()) || []) if (!canEnd.has(p)) { canEnd.add(p); queue.push(p); }
    const stuck = [...nodes.keys()].filter((k) => !canEnd.has(k)).map((k) => ({ passage: nodes.get(k).name, path: pathOf(k) }));
    for (const e of endings) Object.defineProperty(e, 'path', { get: () => pathOf(e.key) });
    return { endings, stuck, states: nodes.size };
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
