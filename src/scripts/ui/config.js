/* SugarCube configuration and passage bookkeeping (browser only). */
(function () {
	'use strict';

	/* One history state: the browser Back button cannot undo a decision. */
	Config.history.maxStates = 1;
	Config.history.controls = false;
	/* Autosave every story passage, but never the title screen or academic pages,
	   so returning to the title does not overwrite progress. */
	Config.saves.autosave = ['scene', 'document', 'conversation', 'phone', 'terminal', 'bulletin', 'side', 'stub', 'ending'];
	Config.saves.slots = 6;
	/* Blank lines become paragraphs; layout passages use the `nobr` tag. */
	Config.cleanupWikifierOutput = true;

	/* Save what the player did inside the current passage too (clues marked,
	   files retrieved at the terminal); see setup.commitStateToSave. */
	Config.saves.onSave = function (save) {
		setup.commitStateToSave(save, State.variables);
	};

	/* Re-draw one of the desk's side panels without leaving the passage. */
	setup.refreshPanel = function (selector) {
		var el = $(selector);
		var name = el.attr('data-passage');
		if (name && Story.has(name)) {
			el.empty().wiki(Story.get(name).processText().trim());
		}
	};

	/* How to play: the HowToPlay passage, shown in a dialog over whatever is on
	   screen. Opening it never navigates, so story variables, history and saves
	   are untouched, and closing it returns focus to the link that opened it. */
	setup.openManual = function () {
		Dialog.setup('Desk instructions · How to play', 'manual-dialog');
		Dialog.wiki(Story.get('HowToPlay').processText());
		if (setup.manualTrainingButton) { Dialog.append(setup.manualTrainingButton()); }
		Dialog.open();
	};
	/* SugarCube 2.30 dialogs have no keyboard dismissal; Escape closes any open
	   dialog (instructions, historical notes, saves). */
	$(document).on('keydown', function (ev) {
		if (ev.key === 'Escape' && Dialog.isOpen()) {
			Dialog.close();
		}
	});

	/* Accessibility: the passage area is not a live region (it would re-read the
	   whole page on every move). Instead, focus moves to the new passage text, so
	   keyboard and screen-reader users continue reading from its start. */
	$(document).on(':passagedisplay', function () {
		/* A Russian term inside a link label is part of the link, not a separate
		   tab stop (the link itself shows the tooltip when focused). */
		$('#passages a .ru[tabindex], #passages button .ru[tabindex]').removeAttr('tabindex');
		var main = document.getElementById('passages');
		if (main && typeof main.focus === 'function') {
			main.focus({ preventScroll: true });
		}
	});
	$(document).on('click', '.skip-link', function (ev) {
		ev.preventDefault();
		document.getElementById('passages').focus();
	});

	$(document).on(':passagestart', function (ev) {
		var v = State.variables;
		var tags = ev.passage.tags;
		$('html').attr('data-kind', tags.join(' '));
		if (tags.indexOf('academic') === -1) {
			v.backTo = ev.passage.title;
		}
		if (tags.indexOf('scene') !== -1) {
			v.returnTo = ev.passage.title;
		}
		if (tags.indexOf('document') !== -1) {
			Object.keys(setup.documents).forEach(function (id) {
				if (setup.documents[id].passage === ev.passage.title) {
					setup.setDoc(v, id, 'seen');
				}
			});
		}
	});
}());

/* Favicon: a red star, drawn inline (no image file needed). */
(function () {
	'use strict';
	var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><polygon fill="%23a3201a" points="50,4 61,38 97,38 68,59 79,94 50,72 21,94 32,59 3,38 39,38"/></svg>';
	$('<link rel="icon" type="image/svg+xml">').attr('href', 'data:image/svg+xml,' + svg).appendTo('head');
}());
