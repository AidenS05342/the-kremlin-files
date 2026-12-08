/*
 * The archive of outcomes (endings gallery, Phase 16). Node-safe: references only `setup`.
 * Storage, unlocking and the dialog are in src/scripts/ui/gallery.js.
 *
 * Which endings a player has reached is kept in the browser, apart from any saved game,
 * and never in the story variables: the gallery cannot change a story or an ending.
 */
(function () {
	'use strict';

	/* In the order of the case files. `passage` is the completed ending screen: an
	   ending is documented only there (for the Scapegoat, after the questioning). */
	setup.OUTCOMES = [
		{ key: 'survivor', passage: 'Epilogue_Survivor', title: 'The Survivor', concept: 'Regime change without elite turnover',
			summary: 'Volkov comes through the collapse with his career intact, because the new order needs the old order’s paperwork.' },
		{ key: 'witness', passage: 'Epilogue_Witness', title: 'The Witness', concept: 'Democratization and the transfer of legitimacy',
			summary: 'Volkov puts what he knows before the public. It costs him his career, and changes less than he hoped.' },
		{ key: 'loyalist', passage: 'Epilogue_Loyalist', title: 'The Loyalist', concept: 'Institutional collapse from the inside',
			summary: 'Volkov carries out the institution’s orders to the end, and is left holding nothing.' },
		{ key: 'scapegoat', passage: 'Epilogue_Scapegoat', title: 'The Scapegoat', concept: 'Individuals in a collapsing authoritarian structure',
			summary: 'When the old order falls, someone has to answer for it, and Volkov is the one left holding the papers.' }
	];

	setup.outcomeForPassage = function (title) {
		for (var i = 0; i < setup.OUTCOMES.length; i++) {
			if (setup.OUTCOMES[i].passage === title) { return setup.OUTCOMES[i]; }
		}
		return null;
	};

	/* Only known outcome keys, once each, in file order: whatever is in storage. */
	setup.cleanOutcomes = function (list) {
		var keys = Array.isArray(list) ? list : [];
		return setup.OUTCOMES.map(function (o) { return o.key; }).filter(function (k) { return keys.indexOf(k) !== -1; });
	};

	/* An ending is documented only when the completed ending screen is the one the game's
	   own resolution gives for this state; never in the training exercise, never on the
	   invalid-state page. */
	setup.outcomeToRecord = function (title, v) {
		var o = setup.outcomeForPassage(title);
		if (!o || !v || (setup.isTraining && setup.isTraining(v))) { return null; }
		var resolved = null;
		try { resolved = setup.resolveEnding(v); } catch (e) { resolved = null; }
		return resolved === o.key ? o.key : null;
	};

	function esc(s) {
		return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	}

	/* The archive as HTML. A sealed file shows only its number: no title, no description,
	   no requirement. */
	setup.galleryHTML = function (found, storageOk) {
		var done = setup.cleanOutcomes(found);
		var html = '<div class="archive">';
		html += '<p class="archive-progress"><strong>' + done.length + ' of ' + setup.OUTCOMES.length + ' outcomes documented.</strong> ' +
			'Each file is opened when you reach that ending. Files are kept in this browser, apart from your saved games.</p>';
		if (!storageOk) {
			html += '<p class="archive-warning">This browser is not keeping records (storage is blocked or full). Outcomes are documented only until the page is closed.</p>';
		}
		html += '<ol class="archive-files">';
		setup.OUTCOMES.forEach(function (o, i) {
			var open = done.indexOf(o.key) !== -1;
			if (open) {
				html += '<li class="archive-file archive-file--open"><span class="archive-no">File ' + (i + 1) + '</span>' +
					'<span class="archive-stamp" lang="ru">Дело закрыто</span><span class="archive-stamp-en">case closed · documented ✓</span>' +
					'<h3 class="archive-title">' + esc(o.title) + '</h3>' +
					'<p class="archive-summary">' + esc(o.summary) + '</p>' +
					'<p class="archive-concept">' + esc(o.concept) + '</p></li>';
			} else {
				html += '<li class="archive-file archive-file--sealed"><span class="archive-no">File ' + (i + 1) + '</span>' +
					'<span class="archive-sealed">Sealed · outcome not yet documented</span>' +
					'<span class="archive-redact" aria-hidden="true"></span><span class="archive-redact archive-redact--short" aria-hidden="true"></span></li>';
			}
		});
		html += '</ol></div>';
		return html;
	};
}());
