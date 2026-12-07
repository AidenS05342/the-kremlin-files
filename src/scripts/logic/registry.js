/*
 * Registry terminal search. Node-safe: references only `setup`.
 * Data lives in setup.registry (src/scripts/data/registry.js).
 */
(function () {
	'use strict';

	// Latin letters that look identical to Cyrillic ones on a 1991 keyboard layout.
	var LOOKALIKE = { a: 'а', c: 'с', e: 'е', o: 'о', p: 'р', x: 'х', k: 'к', m: 'м', t: 'т', b: 'в', h: 'н', y: 'у' };
	var NEEDS_MAP = /[0-9Ѐ-ӿ]/;

	function mapToken(token) {
		if (!NEEDS_MAP.test(token)) { return token; }
		return token.replace(/[a-z]/g, function (ch) { return LOOKALIKE[ch] || ch; });
	}

	setup.normalizeQuery = function (q) {
		return String(q || '').trim().toLowerCase().split(/\s+/).map(mapToken).join(' ');
	};

	function hasAccess(entry, v) {
		var clues = entry.requiresClues || [];
		var allClues = clues.every(function (id) { return v.clues.indexOf(id) !== -1; });
		if (allClues) { return true; }
		var t = entry.unlockTrust;
		return !!(t && v.trust[t.who] >= t.min);
	}

	/* Language of a terminal output line: 'ru' for all-Russian lines, otherwise null
	   (mixed lines keep the page language). Used for screen-reader pronunciation. */
	setup.lineLang = function (text) {
		var s = String(text || '');
		return /[Ѐ-ӿ]/.test(s) && !/[a-z]/i.test(s) ? 'ru' : null;
	};

	var ACTS = ['prologue', 'act1', 'act2', 'act3', 'epilogue'];

	/* A record with `fromAct` is not registered yet before that act. */
	function existsYet(entry, v) {
		if (!entry.fromAct || !v.act) { return true; }
		return ACTS.indexOf(v.act) >= ACTS.indexOf(entry.fromAct);
	}

	/* Packet 7/С is issued once. After the Act I decision the terminal no longer sends
	   it to the tray: it is filed, in Volkov's drawer, with Rudin, or gone. */
	function issuable(docId, v) {
		if (docId !== 'd4') { return true; }
		return !(v.flags && v.flags.a1Decision);
	}

	setup.searchRegistry = function (query, v) {
		var q = setup.normalizeQuery(query);
		var entries = setup.registry || [];
		for (var i = 0; i < entries.length; i++) {
			var e = entries[i];
			var match = e.keys.some(function (k) { return setup.normalizeQuery(k) === q; });
			if (!match || !existsYet(e, v)) { continue; }
			if (hasAccess(e, v)) {
				var found = { status: 'found', lines: e.foundLines.slice() };
				if (e.docId && issuable(e.docId, v)) {
					found.docId = e.docId;
				} else if (e.docId) {
					found.lines = found.lines.filter(function (l) { return l.indexOf('ВЫДАНА') === -1; });
					found.lines.push('ПОВТОРНАЯ ВЫДАЧА НЕ ПРОИЗВОДИТСЯ', 'not issued again: the file has already left the registry');
				}
				return found;
			}
			return { status: 'restricted', lines: e.restrictedLines.slice() };
		}
		return { status: 'notfound', lines: ['ЗАПИСЬ НЕ НАЙДЕНА', 'RECORD NOT FOUND'] };
	};
}());
