/*
 * Audio: which sound belongs to which moment. Node-safe (references only `setup`), so the rules are tested
 * without a browser. Playback is in src/scripts/ui/audio.js (a different file name: Tweego names script
 * passages by file name, so two files called audio.js would overwrite each other); documentation in
 * docs/audio.md.
 *
 * Audio never reads or writes story variables beyond reading them here, and never
 * changes what the player can do: every sound repeats something already shown in text.
 */
(function () {
	'use strict';

	/* Defaults for the Sound settings (stored by SugarCube's Setting API in the browser's
	   local storage, never in the saved game). Ambient sound is off until the player turns
	   it on; nothing plays before the player's first click or key press. */
	setup.AUDIO_DEFAULTS = {
		audioMaster: true,
		audioAmbient: false,
		audioEffects: true,
		audioMasterVolume: 70,
		audioAmbientVolume: 50,
		audioEffectsVolume: 60
	};

	/* The sound effect for arriving at a passage, or null. Deliberately few:
	   lifting the receiver for a call, paper for a document, and three moments where the
	   text describes a machine at work. */
	setup.audioCueFor = function (name, tags, v) {
		tags = tags || [];
		if (tags.indexOf('phone') !== -1) { return 'lift'; }
		if (tags.indexOf('document') !== -1) { return 'paper'; }
		if (name === 'A1_End') {
			var d = v && v.flags && v.flags.a1Decision;
			return d === 'copied' ? 'typewriter' : d === 'kept' ? 'drawer' : null;
		}
		if (name === 'A3_Shredder') { return 'shredder'; }
		return null;
	};

	/* A pending call rings (a few times at most). */
	setup.audioShouldRing = function (v) {
		return !!(v && v.phone && v.phone.passage);
	};
}());
