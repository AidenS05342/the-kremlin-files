/* Training exercise (Phase 14): entering and leaving the tutorial, the save guard, and
   the lesson macros (browser only). Rules and data: src/scripts/logic/training.js.
   Architecture and the isolation guarantees: docs/tutorial.md. */
(function () {
	'use strict';

	var STASH_KEY = 'kremlin-files.tutorial-stash';
	var RECORD_KEY = 'kremlin-files.tutorial';
	var holding = false; // true while the player's game is being put back

	/* ---- The save guard ----
	   No save of any kind (the autosave, a save slot, a save file) can be made while the
	   training state is loaded, or while the player's own game is being restored. The
	   tutorial passages are also not on the autosave tag list (Config.saves.autosave);
	   this guard covers the real Notebook, Dictionary and Historical notes pages, which
	   the last lesson opens and which normally autosave. */
	Config.saves.isAllowed = function () {
		return !holding && !setup.isTraining(State.variables);
	};

	function session(op, value) {
		try {
			if (op === 'get') { return JSON.parse(window.sessionStorage.getItem(STASH_KEY)); }
			if (op === 'set') { window.sessionStorage.setItem(STASH_KEY, JSON.stringify(value)); }
			if (op === 'del') { window.sessionStorage.removeItem(STASH_KEY); }
		} catch (e) { /* private mode: the in-memory copy below still works */ }
		return null;
	}
	var stash = null;
	function getStash() { return stash || (stash = session('get')); }

	/* Whether this browser has finished or declined the tutorial before (a preference
	   like the sound settings: not story state, never in a save). */
	setup.tutorialRecord = function (value) {
		try {
			if (value) { window.localStorage.setItem(RECORD_KEY, value); }
			return window.localStorage.getItem(RECORD_KEY);
		} catch (e) { return null; }
	};
	/* First-time players (no record, no autosave) see the tutorial recommended. */
	setup.tutorialRecommended = function () {
		var saved = false;
		try { saved = Save.autosave.ok() && Save.autosave.has(); } catch (e) { saved = false; }
		return !setup.tutorialRecord() && !saved;
	};

	function replaceVariables(fresh) {
		var v = State.variables;
		Object.keys(v).forEach(function (k) { delete v[k]; });
		Object.assign(v, fresh);
	}

	/* Start (or, from inside the tutorial, restart) the training exercise. */
	setup.startTutorial = function () {
		if (Dialog.isOpen()) { Dialog.close(); }
		var v = State.variables;
		if (setup.isTraining(v)) {
			replaceVariables(setup.trainingState(v.tutorial.origin, v.tutorial.from));
		} else {
			var from = State.passage;
			stash = setup.trainingStash(State.marshalForSave(), v, from);
			session('set', stash);
			replaceVariables(setup.trainingState(from === 'Start' ? 'title' : 'game', from));
		}
		Engine.play(setup.TRAINING.welcome);
	};

	/* Leave the tutorial. dest: 'back' (wherever it was opened from), 'title', 'new'
	   (start a new game) or 'continue' (load the autosave). The player's own game is
	   always put back first, exactly as it was; no save is written on the way. */
	setup.exitTutorial = function (dest) {
		if (Dialog.isOpen()) { Dialog.close(); }
		var saved = getStash();
		holding = true;
		try {
			if (saved && saved.state) {
				State.unmarshalForSave(saved.state);
			} else {
				/* The kept game is gone (storage cleared): never invent one. */
				replaceVariables(setup.newGame());
				dest = dest === 'back' ? 'title' : dest;
			}
			stash = null;
			session('del');
			if (dest === 'new') {
				Object.assign(State.variables, setup.newGame());
				Engine.play('Briefing');
			} else if (dest === 'continue' && Save.autosave.ok() && Save.autosave.has()) {
				Save.autosave.load();
			} else if (dest === 'title' || !saved) {
				Engine.play('Start');
			} else {
				Engine.show();
			}
		} finally {
			holding = false;
		}
	};

	/* Next lesson (7 = completion). */
	setup.tutorialGo = function (n) {
		var passage = setup.trainingGo(State.variables, n);
		if (n >= 7) { setup.tutorialRecord('done'); }
		Engine.play(passage);
	};
	setup.tutorialSkipAll = function (dest) {
		if (!setup.tutorialRecord()) { setup.tutorialRecord('skipped'); }
		setup.exitTutorial(dest);
	};

	/* ---- In-passage feedback ---- */
	function feedback(text, ok, where) {
		var box = $('#passages ' + (where ? where + ' ' : '') + '.tut-feedback').first();
		box.empty().removeClass('tut-feedback--ok tut-feedback--try');
		if (text) {
			box.addClass(ok ? 'tut-feedback--ok' : 'tut-feedback--try');
			$('<span class="tut-feedback-mark" aria-hidden="true"></span>').text(ok ? '✓ ' : '✗ ').appendTo(box);
			$('<span></span>').text((ok ? 'Correct. ' : 'Not quite. ') + text).appendTo(box);
		}
	}
	function tick(task) {
		$('#passages .tut-task[data-task="' + task + '"]').addClass('done')
			.find('.tut-task-state').text('✓ done');
	}
	function reveal(sel, focus) {
		var el = $('#passages ' + sel).removeClass('is-hidden');
		if (focus) { el.find('a, button').first().trigger('focus'); }
	}
	setup.tutorialFeedback = feedback;

	/* Lesson 2: what is the memo's classification? */
	setup.tutorialClassify = function (answer) {
		var t = State.variables.tutorial;
		if (answer === 'dsp') {
			t.classified = true;
			tick('classify');
			feedback('ДСП, “for official use only”: the lowest restriction. СЕКРЕТНО (secret) and higher are restricted files, issued only against a signature.', true);
		} else if (answer === 'secret') {
			feedback('Look again at the stamp in the top corner: it reads ДСП, not СЕКРЕТНО.', false);
		} else {
			feedback('Every file is marked. Look at the stamp in the top corner of the memo.', false);
		}
	};

	/* Lesson 3: where did the ribbons go? */
	setup.tutorialInterpret = function (answer) {
		var t = State.variables.tutorial;
		if (answer === 'room') {
			t.interpreted = true;
			tick('interpret');
			feedback('The line “issued to: room 108” says where the file went. In the story, a record like this can show who really received something.', true, '.tut-card--after');
			reveal('.tut-next', true);
		} else {
			feedback('Read the English line beginning “issued to”.', false, '.tut-card--after');
		}
	};

	/* Lesson 4: answer the orientation officer. */
	setup.tutorialAnswer = function (answer) {
		var t = State.variables.tutorial;
		var a = setup.TRAINING_ANSWERS[answer];
		t.answer = answer;
		$('#passages .tut-reply').text(a.reply);
		$('#passages .tut-call-effect').text(a.effect);
		$('#passages .tut-call-choices').addClass('is-hidden');
		reveal('.tut-call-after');
		reveal('.tut-next');
		tick('answer');
		$('#passages .tut-call-after').attr('tabindex', '-1').trigger('focus');
	};
	setup.tutorialAnswerAgain = function () {
		State.variables.tutorial.answer = null;
		$('#passages .tut-call-after').addClass('is-hidden');
		$('#passages .tut-call-choices').removeClass('is-hidden').find('a, button').first().trigger('focus');
	};

	/* Lesson 5: the practice decision. */
	setup.tutorialDecide = function (choice) {
		var v = State.variables;
		var lines = setup.trainingDecide(v, choice);
		var list = $('#passages .tut-consequences').empty();
		lines.forEach(function (l) { $('<li></li>').text(l).appendTo(list); });
		$('#passages .tut-mind').text(setup.stateOfMind(v));
		reveal('.tut-decision-after');
		reveal('.tut-next');
		tick('decide');
		setup.refreshPanel('#tray');
		$('#passages .tut-decision-after').attr('tabindex', '-1').trigger('focus');
	};

	/* ---- Macros ---- */

	/* <<tutprogress>>: lesson n of 6, with each lesson's state in words. */
	Macro.add('tutprogress', {
		handler: function () {
			var t = State.variables.tutorial;
			var cur = setup.trainingLesson(t.lesson) || setup.trainingLesson(1);
			var nav = $('<nav class="tut-progress" aria-label="Training progress"></nav>');
			$('<p class="tut-tag"></p>').html('<span lang="ru">Учебное занятие</span> · Training exercise · not part of the story').appendTo(nav);
			$('<p class="tut-step"></p>').text('Lesson ' + cur.n + ' of 6 · ' + cur.title).appendTo(nav);
			var ol = $('<ol class="tut-steps"></ol>').appendTo(nav);
			setup.TRAINING.lessons.forEach(function (l) {
				var li = $('<li></li>').appendTo(ol);
				var state = l.n < cur.n ? 'done' : l.n === cur.n ? 'current' : 'todo';
				li.addClass('tut-steps--' + state);
				$('<span aria-hidden="true"></span>').text(state === 'done' ? '✓' : String(l.n)).appendTo(li);
				$('<span class="tut-steps-name"></span>').text(l.title).appendTo(li);
				$('<span class="sr-only"></span>').text(state === 'done' ? ' (done)' : state === 'current' ? ' (current lesson)' : '').appendTo(li);
				if (state === 'current') { li.attr('aria-current', 'step'); }
			});
			nav.appendTo(this.output);
		}
	});

	/* <<tuttask "id" "label">>: one item of the lesson's checklist. */
	Macro.add('tuttask', {
		handler: function () {
			var id = this.args[0];
			var t = State.variables.tutorial;
			var done = { classify: t.classified, mark: t.marked, find: t.found, interpret: t.interpreted, answer: !!t.answer, decide: !!t.decision,
				notebook: !!t.opened.notebook, dictionary: !!t.opened.dictionary, open: t.lesson > 1 || t.memoRead,
				back: t.lesson > 2, terminal: !!t.opened.terminal || t.found }[id];
			var li = $('<li class="tut-task"></li>').attr('data-task', id).toggleClass('done', !!done);
			$('<span class="tut-task-label"></span>').text(this.args[1]).appendTo(li);
			$('<span class="tut-task-state"></span>').text(done ? '✓ done' : '○ to do').appendTo(li);
			li.appendTo(this.output);
		}
	});

	/* <<tuthint>>…<</tuthint>>: an optional hint, closed until asked for. */
	Macro.add('tuthint', {
		tags: null,
		handler: function () {
			var d = $('<details class="tut-hint"></details>');
			$('<summary>Need a hint?</summary>').appendTo(d);
			$('<div class="tut-hint-body"></div>').wiki(this.payload[0].contents).appendTo(d);
			d.appendTo(this.output);
		}
	});

	/* <<tutfeedback>>: where answers are confirmed or corrected (read out by screen readers). */
	Macro.add('tutfeedback', {
		handler: function () {
			$('<div class="tut-feedback" role="status" aria-live="polite"></div>').appendTo(this.output);
		}
	});

	/* <<tutcontrols>>: skip this lesson, or leave the training altogether. */
	Macro.add('tutcontrols', {
		handler: function () {
			var t = State.variables.tutorial;
			var box = $('<div class="tut-controls"></div>');
			$('<button type="button" class="tut-skip"></button>')
				.text(t.lesson >= 6 ? 'Skip to the end of training →' : 'Skip this lesson →')
				.on('click', function () { setup.tutorialGo(t.lesson + 1); })
				.appendTo(box);
			$('<button type="button" class="tut-leave"></button>')
				.text('Leave training · ' + setup.trainingReturnLabel(t).replace(/^Return to /, 'back to '))
				.on('click', function () { setup.exitTutorial('back'); })
				.appendTo(box);
			box.appendTo(this.output);
		}
	});

	/* <<practiceclue>>text<</practiceclue>>: the practice key phrase (looks and works like
	   a real one, but is recorded only in the training state). */
	Macro.add('practiceclue', {
		tags: null,
		handler: function () {
			var t = State.variables.tutorial;
			var btn = $('<button type="button" class="clue"></button>')
				.attr('aria-label', 'Mark key phrase: ' + setup.TRAINING.phrase)
				.wiki(this.payload[0].contents)
				.appendTo(this.output);
			if (t.marked) { btn.addClass('marked').attr('aria-pressed', 'true'); }
			btn.on('click', function () {
				if (!t.marked) {
					t.marked = true;
					setup.toast('Записано · Recorded in notebook');
					tick('mark');
				}
				btn.addClass('marked').attr('aria-pressed', 'true');
			});
		}
	});

	/* The How to Play dialog ends with a button that starts (or restarts) the training. */
	setup.manualTrainingButton = function () {
		var inTraining = setup.isTraining(State.variables);
		var box = $('<div class="manual-training"></div>');
		$('<button type="button" class="tut-start"></button>')
			.text(inTraining ? 'Restart the training exercise' : 'Replay the training exercise (about 4 minutes)')
			.on('click', function () { setup.startTutorial(); })
			.appendTo(box);
		$('<p class="manual-note"></p>').text('Training uses practice files only. It never changes your game or your saves, and it returns you here when you finish or leave.').appendTo(box);
		return box;
	};

	/* ---- Passage bookkeeping ---- */
	$(document).on(':passagestart', function (ev) {
		if (setup.isTraining(State.variables)) { setup.trainingArrive(State.variables, ev.passage.title); }
	});
	$(document).on(':passagedisplay', function (ev) {
		var v = State.variables;
		var focus = '';
		if (setup.isTraining(v) && ev.passage.tags.indexOf('tutorial-lesson') !== -1) {
			focus = { 1: 'tray', 3: 'instruments', 4: 'instruments', 6: 'bar' }[v.tutorial.lesson] || '';
		}
		$('html').attr('data-tut-focus', focus);
	});

	/* Lesson 3: answers from the practice terminal (see src/scripts/ui/terminal.js). */
	$(document).on(':registrysearch', function (ev, result) {
		var v = State.variables;
		if (!setup.isTraining(v)) { return; }
		var t = v.tutorial;
		if (result.status === 'found') {
			t.found = true;
			tick('find');
			feedback('The registry found the record. Read it on the screen, then answer the question under the terminal.', true);
			reveal('.tut-card--after');
			return;
		}
		t.fails += 1;
		var why = result.near === 'number' ? 'The number is right, but it has two letters in front of it.'
			: result.near === 'letters' ? 'The letters are right; check the number after them.'
			: 'The practice registry has no file under that. Use the reference number printed on the practice memo.';
		feedback(why + ' Try again: there is no limit.', false);
		if (t.fails >= setup.TRAINING.hintAfter) {
			$('#passages .tut-hint').attr('open', '');
		}
	});
}());
