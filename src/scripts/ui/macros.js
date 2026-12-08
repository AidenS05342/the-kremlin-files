/* Custom macros: <<ru>>, <<note>>, <<clue>>…<</clue>>, <<returnlink>> (browser only). */
(function () {
	'use strict';

	function pushOnce(list, id) {
		if (list.indexOf(id) === -1) { list.push(id); }
	}

	function toast(text) {
		var el = $('<div class="toast" role="status"></div>').text(text).appendTo('body');
		setTimeout(function () { el.addClass('toast--out'); }, 1800);
		setTimeout(function () { el.remove(); }, 2400);
	}
	setup.toast = toast;

	/* <<ru "id" ["display text"]>> — Russian term with tooltip; records it in the Dictionary.
	   Cyrillic display text is marked lang="ru" so screen readers pronounce it in Russian;
	   the translation is given to screen readers as hidden text (the visual tooltip is
	   hidden from them). Inside a link label the term is not separately focusable. */
	Macro.add('ru', {
		handler: function () {
			var id = this.args[0];
			var g = setup.glossary[id];
			if (!g) { return this.error('unknown glossary id "' + id + '"'); }
			pushOnce(State.variables.glossary, id);
			var shown = this.args[1] || g.ru;
			/* Only Russian text is annotated. When the passage shows the term in English
			   (e.g. “Urgent” for срочно), it is plain text: a dotted underline always means
			   Russian. The term is still added to the Dictionary. */
			if (!/[Ѐ-ӿ]/.test(shown)) {
				$(this.output).append(document.createTextNode(shown));
				return;
			}
			/* The tooltip shows the stressed form (an acute accent on the stressed vowel) where
			   the glossary gives one. */
			var term = $('<span class="ru"></span>').attr('data-tip', (g.stress || g.ru) + ' · ' + g.translit + ' · ' + g.en);
			if ($(this.output).closest('a, button').length === 0) { term.attr('tabindex', '0'); }
			$('<span lang="ru"></span>').text(shown).appendTo(term);
			$('<span class="sr-only"></span>').text(' (' + g.translit + ': ' + g.en + ')').appendTo(term);
			term.appendTo(this.output);
		}
	});

	/* <<note "id">> — historical-note stamp; opens the note with its citations. */
	setup.openNote = function (id) {
		var n = setup.notes[id];
		pushOnce(State.variables.notesSeen, id);
		var html = '<p class="note-date">' + n.date + '</p><p>' + n.body + '</p>';
		var STATUS = {
			verified: 'Verified (November 2026) against the sources below. Book sources are general support; no page numbers have been confirmed.',
			partial: 'Partly verified (November 2026). Still to check: ',
			reconstruction: 'Reconstruction: not a documented historical object. '
		};
		if (n.sources && n.sources.length) {
			html += '<h3>Sources</h3><ul class="note-sources">' + n.sources.map(function (key) {
				var loc = n.locators && n.locators[key];
				return '<li>' + setup.citationHTML(key) + (loc ? ' <span class="note-loc">— ' + loc + '</span>' : '') + '</li>';
			}).join('') + '</ul>';
		}
		html += '<p class="note-flag note-flag--' + n.status + '">' + STATUS[n.status] + (n.status === 'verified' ? '' : (n.remaining || '')) + '</p>';
		Dialog.setup('ИСТОРИЧЕСКАЯ СПРАВКА · ' + n.title, 'note-dialog');
		Dialog.append(html);
		Dialog.open();
	};

	Macro.add('note', {
		handler: function () {
			var id = this.args[0];
			if (!setup.notes[id]) { return this.error('unknown note id "' + id + '"'); }
			$('<button type="button" class="note-stamp"></button>')
				.attr('title', 'Historical note: ' + $('<span>').html(setup.notes[id].title).text())
				.html('<span lang="ru">ИСТОРИЧЕСКАЯ СПРАВКА</span><small>historical note</small>')
				.on('click', function () { setup.openNote(id); })
				.appendTo(this.output);
		}
	});

	/* <<clue "id">>text<</clue>> — a key phrase the player can mark into the notebook. */
	Macro.add('clue', {
		tags: null,
		handler: function () {
			var id = this.args[0];
			if (!setup.clues[id]) { return this.error('unknown clue id "' + id + '"'); }
			var btn = $('<button type="button" class="clue"></button>')
				.attr('aria-label', 'Mark clue: ' + setup.clues[id].label)
				.wiki(this.payload[0].contents)
				.appendTo(this.output);
			if (State.variables.clues.indexOf(id) !== -1) { btn.addClass('marked').attr('aria-pressed', 'true'); }
			btn.on('click', function () {
				if (setup.markClue(State.variables, id)) {
					toast('Записано · Recorded in notebook');
				}
				btn.addClass('marked').attr('aria-pressed', 'true');
			});
		}
	});

	/* <<citation key>>: a bibliography entry with working links, inserted as HTML without
	   SugarCube's automatic linking (see setup.citationHTML). */
	Macro.add('citation', {
		handler: function () {
			$('<span class="citation"></span>').html(setup.citationHTML(this.args[0])).appendTo(this.output);
		}
	});

	/* <<unavailable "label" "reason">> — a choice Volkov cannot take, shown as plain
	   text (not a link) with an in-world reason from setup.choiceNotes. */
	Macro.add('unavailable', {
		handler: function () {
			var note = setup.choiceNotes[this.args[1]];
			if (!note) { return this.error('unknown choice note "' + this.args[1] + '"'); }
			var el = $('<span class="choice-unavailable"></span>');
			$('<span class="choice-label"></span>').text(this.args[0]).appendTo(el);
			$('<span class="choice-why"></span>').text(note).appendTo(el);
			el.appendTo(this.output);
		}
	});

	/* <<returnlink ["label"]>> — back to the last main-line scene. */
	Macro.add('returnlink', {
		handler: function () {
			var target = State.variables.returnTo || 'Start';
			$('<button type="button" class="return-link"></button>')
				.text(this.args[0] || '← Return to desk')
				.on('click', function () { Engine.play(target); })
				.appendTo(this.output);
		}
	});
}());
