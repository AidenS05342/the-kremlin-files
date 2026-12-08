/*
 * Training exercise (Phase 14): the Node-safe rules of the interactive tutorial.
 * References only `setup`. The browser side (entering, leaving, macros) is in
 * src/scripts/ui/tutorial.js.
 *
 * Isolation: the tutorial never edits the player's game. While it runs, SugarCube's
 * variables are replaced by a separate training state (setup.trainingState), which is
 * marked by its `tutorial` key; the player's own state is kept aside (setup.trainingStash)
 * and put back unchanged when the tutorial ends. Nothing here reads or writes a story
 * flag, a character's trust, the packet, or an ending rule.
 */
(function () {
	'use strict';

	setup.TRAINING = {
		lessons: [
			{ n: 1, title: 'The desk', passage: 'Tut_L1' },
			{ n: 2, title: 'Documents', passage: 'Tut_Doc' },
			{ n: 3, title: 'The registry terminal', passage: 'Tut_L3' },
			{ n: 4, title: 'The telephone', passage: 'Tut_L4' },
			{ n: 5, title: 'Consequences', passage: 'Tut_L5' },
			{ n: 6, title: 'Support tools', passage: 'Tut_L6' }
		],
		welcome: 'Tut_Welcome',
		done: 'Tut_Done',
		/* The practice memo's reference number and its registry record. */
		reference: 'УК-17',
		phrase: 'delivery reference УК-17',
		record: [
			'УК-17 · ЛЕНТА ДЛЯ ПИШУЩЕЙ МАШИНКИ · 2 КОР.',
			'training record: typewriter ribbon, 2 boxes',
			'ВЫДАНО: КОМН. 108 · 14:00',
			'issued to: room 108, at 14:00',
			'УЧЕБНАЯ ЗАПИСЬ',
			'training record: not part of the story'
		],
		/* After this many unsuccessful searches the hint opens by itself. */
		hintAfter: 2
	};

	/* A fresh training state. Same shape as a new game (so the real desk panels can show
	   it) plus the `tutorial` record; nothing in it is ever saved. */
	setup.trainingState = function (origin, from) {
		var v = setup.newGame();
		v.date = '';
		v.time = '';
		v.returnTo = 'Tut_L1';
		v.tutorial = {
			origin: origin === 'game' ? 'game' : 'title',
			from: from || 'Start',
			lesson: 0,
			memo: 'tray',        // where the practice memo is: tray | kept | filed
			memoRead: false,
			classified: false,   // lesson 2: read the classification correctly
			marked: false,       // lesson 2: marked the practice key phrase
			fails: 0,            // lesson 3: unsuccessful practice searches
			found: false,        // lesson 3: found the practice record
			interpreted: false,  // lesson 3: read the result correctly
			answer: null,        // lesson 4: the answer given on the training line
			decision: null,      // lesson 5: the practice decision
			consequences: [],    // lesson 5: what it changed, in words
			opened: {}           // lesson 6: tools opened (notebook, dictionary, notes)
		};
		return v;
	};

	setup.isTraining = function (v) {
		return !!(v && v.tutorial);
	};

	setup.trainingLesson = function (n) {
		return setup.TRAINING.lessons[n - 1] || null;
	};

	/* Move the training to lesson n (7 = completion) and return the passage to show.
	   Leaving lesson 4 always clears the practice call. */
	setup.trainingGo = function (v, n) {
		var t = v.tutorial;
		t.lesson = Math.max(1, Math.min(7, n));
		v.phone = t.lesson === 4 && !t.answer ? { from: 'Training line · orientation officer', passage: 'Tut_Call' } : null;
		return t.lesson === 7 ? setup.TRAINING.done : setup.trainingLesson(t.lesson).passage;
	};

	/* Arriving at a training passage (called before it is shown). The memo, the practice
	   terminal and the practice call each belong to a lesson: opening one early moves the
	   training on to it. "Return to desk" ($returnTo, used by the real Notebook, Dictionary
	   and Historical notes pages too) always leads to the current lesson. */
	var STATION = { Tut_Doc: 2, Tut_Terminal: 3, Tut_Call: 4 };
	var TOOLS = { Notebook: 'notebook', Dictionary: 'dictionary', NotesIndex: 'notes', Tut_Terminal: 'terminal' };
	setup.trainingArrive = function (v, passage) {
		var t = v.tutorial;
		if (STATION[passage] && t.lesson < STATION[passage]) { t.lesson = STATION[passage]; }
		if (passage === 'Tut_Doc') { t.memoRead = true; }
		if (passage === 'Tut_Call') { v.phone = null; }
		if (TOOLS[passage]) { t.opened[TOOLS[passage]] = true; }
		var cur = setup.trainingLesson(t.lesson);
		v.returnTo = cur ? cur.passage : 'Tut_L1';
	};

	/* The practice registry. Forgiving on purpose: separators are ignored, and Latin
	   letters are read as the Cyrillic ones they resemble or transliterate (YK-17, UK 17
	   and ук17 all find УК-17). Nothing else is in this registry. */
	var LATIN = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', u: 'у' };
	function squash(q) {
		return String(q || '').toLowerCase().replace(/^\s*(поиск|search)\s+/, '')
			.replace(/[a-z]/g, function (ch) { return LATIN[ch] || ch; })
			.replace(/[\s\-–—_./№#]/g, '');
	}
	setup.trainingSearch = function (query) {
		var q = squash(query);
		if (q === squash(setup.TRAINING.reference)) {
			return { status: 'found', lines: setup.TRAINING.record.slice() };
		}
		var near = q.indexOf('17') !== -1 ? 'number' : q.indexOf('ук') !== -1 ? 'letters' : null;
		return { status: 'notfound', near: near, lines: ['ЗАПИСЬ НЕ НАЙДЕНА', 'RECORD NOT FOUND'] };
	};

	/* Lesson 4: how the orientation officer takes each answer, in words. */
	setup.TRAINING_ANSWERS = {
		straight: { reply: 'Good. Clear and by the book. That is what I like to hear.', effect: 'The officer is warmer towards you.' },
		guarded: { reply: 'Only routine, comrade. You need not be so careful with me.', effect: 'The officer is cooler towards you: a guarded answer reads as distrust.' },
		curious: { reply: 'Curious already? Curiosity is noticed in this building.', effect: 'The officer is wary, and your question has been noticed.' }
	};

	/* Lesson 5: the practice decision. Each choice starts again from the same clean
	   training state, so the player can try every option and compare. Uses the real
	   game rules (addPull, addExposure) on the training state only. Returns the
	   consequences in words: never a number, never a threshold. */
	setup.trainingDecide = function (v, choice) {
		var lines = decide(v, choice);
		v.tutorial.consequences = lines.slice();
		return lines;
	};
	function decide(v, choice) {
		var t = v.tutorial;
		v.pulls = { loyalty: 0, reform: 0, survival: 0 };
		v.exposure = 0;
		v.kept = [];
		t.memo = 'tray';
		t.decision = choice;
		if (choice === 'file') {
			setup.addPull(v, 'loyalty', 1);
			t.memo = 'filed';
			return ['Loyalty: you followed the rules to the letter.', 'Documents: the memo has left your desk for the registry.'];
		}
		if (choice === 'keep') {
			setup.addPull(v, 'survival', 1);
			t.memo = 'kept';
			return ['Survival: you kept something back, just in case.', 'Documents: the memo is now in your desk drawer. Papers you hold can protect you, or be found on you.'];
		}
		if (choice === 'show') {
			setup.addPull(v, 'reform', 1);
			setup.addExposure(v, 1);
			return ['Reform: you decided someone else ought to know.', 'Trust: the colleague you showed it to now shares something with you.', 'Exposure: one more person knows what you know. Attention adds up.'];
		}
		throw new Error('trainingDecide: unknown choice "' + choice + '"');
	}

	/* The player's own game, kept aside while the tutorial runs: SugarCube's marshalled
	   state, with the live variables committed exactly as a save commits them
	   (setup.commitStateToSave), so clues marked in the current scene are not lost.
	   A deep, plain copy: nothing the tutorial does can reach it. */
	setup.trainingStash = function (marshalled, live, passage) {
		var copy = { state: JSON.parse(JSON.stringify(marshalled)), passage: passage };
		setup.commitStateToSave(copy, JSON.parse(JSON.stringify(live)));
		return copy;
	};

	/* Where the tutorial was opened from, for its "return" button. */
	setup.trainingReturnLabel = function (t) {
		if (!t || t.origin === 'title' || t.from === 'Start') { return 'Return to the title screen'; }
		if (t.from === 'Briefing') { return 'Return to your personnel file'; }
		return 'Return to your game';
	};
}());
