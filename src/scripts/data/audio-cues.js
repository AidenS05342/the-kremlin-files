/*
 * Audio: which sound belongs to which moment, which Russian voice may be used, and which
 * terms may be pronounced. Node-safe (references only `setup`), so the rules are tested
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
		audioPronounce: true,
		audioMasterVolume: 70,
		audioAmbientVolume: 35,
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

	/* Pronunciation uses the browser's own speech synthesis. Only a voice whose language
	   is Russian may be used; there is no fallback to another language. Prefers ru-RU and
	   a voice installed on the device. Returns null if there is none. */
	setup.pickRussianVoice = function (voices) {
		var ru = (voices || []).filter(function (x) { return x && /^ru(-|_|$)/i.test(x.lang || ''); });
		if (!ru.length) { return null; }
		ru.sort(function (a, b) {
			var sa = (/^ru[-_]RU$/i.test(a.lang) ? 2 : 0) + (a.localService ? 1 : 0);
			var sb = (/^ru[-_]RU$/i.test(b.lang) ? 2 : 0) + (b.localService ? 1 : 0);
			return sb - sa;
		});
		return ru[0];
	};

	/* Terms that are not pronounced: abbreviations read letter by letter (the glossary
	   already spells out how they are said) and the reconstructed spoken form of 7/С. */
	setup.AUDIO_NOT_PRONOUNCED = {
		'tsk-kpss': 'abbreviation, read letter by letter (see the transliteration)',
		'gkchp': 'abbreviation, read letter by letter (see the transliteration)',
		'paket-sem-es': 'a reconstructed spoken form, not verified'
	};

	setup.pronounceable = function (id) {
		return !!setup.glossary && !!setup.glossary[id] && !setup.AUDIO_NOT_PRONOUNCED[id];
	};
}());
