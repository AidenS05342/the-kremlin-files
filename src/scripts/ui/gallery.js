/* The archive of outcomes (endings gallery, Phase 16; browser only). Rules and text:
   src/scripts/logic/outcomes.js.

   Persistence: the keys of the endings reached are kept in localStorage under
   `kremlin-files.endings`, apart from SugarCube's saves, so they survive new games,
   loading older saves, the title screen and reloads. If storage is blocked, the archive
   works for the current page only and says so.

   The archive is a dialog over the current screen. Opening and closing it never
   navigates, so it cannot change the story state or write a save. */
(function () {
	'use strict';

	var KEY = 'kremlin-files.endings';
	var memory = [];      // used when storage is unavailable
	var storageOk = true;

	function load() {
		try {
			var raw = window.localStorage.getItem(KEY);
			storageOk = true;
			return setup.cleanOutcomes(raw ? JSON.parse(raw) : []);
		} catch (e) {
			storageOk = false;
			return setup.cleanOutcomes(memory);
		}
	}
	function store(list) {
		memory = list.slice();
		try {
			window.localStorage.setItem(KEY, JSON.stringify(list));
			storageOk = true;
		} catch (e) {
			storageOk = false;
		}
	}

	setup.galleryFound = function () {
		return setup.cleanOutcomes(load().concat(memory));
	};

	setup.galleryRecord = function (key) {
		var list = setup.galleryFound();
		if (list.indexOf(key) === -1) { store(setup.cleanOutcomes(list.concat([key]))); }
		return setup.galleryFound();
	};

	setup.openGallery = function () {
		var found = setup.galleryFound();
		Dialog.setup('Archive of outcomes', 'gallery-dialog');
		Dialog.append(setup.galleryHTML(found, storageOk));
		Dialog.open();
	};

	/* Document an ending when its completed screen is shown, and only if the game's own
	   ending resolution agrees (setup.outcomeToRecord). */
	$(document).on(':passagedisplay', function (ev) {
		try {
			var key = setup.outcomeToRecord(ev.passage.title, State.variables);
			if (key) { setup.galleryRecord(key); }
		} catch (e) { /* the story continues whatever happens here */ }
	});
}());
