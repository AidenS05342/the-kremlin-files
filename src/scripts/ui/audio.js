/*
 * Audio (browser only). Optional sound: office ambience, a few effects, and Russian
 * pronunciation in the Dictionary. Documentation: docs/audio.md.
 *
 * - Every sound is synthesized here with the Web Audio API. There are no audio files:
 *   nothing to license, nothing to download, nothing for GitHub Pages to serve. The
 *   sounds are reconstructions, not recordings from 1991.
 * - Pronunciation uses the browser's own speech synthesis, only with a Russian voice.
 * - Preferences use SugarCube's Setting API (browser storage), never story variables,
 *   so they do not affect saves, story state or the path simulation.
 * - Nothing plays until the player clicks or presses a key (browser autoplay rules),
 *   and any failure leaves the game silent but working.
 */
(function () {
	'use strict';

	var D = setup.AUDIO_DEFAULTS || {};
	var ctx = null;
	var bus = {};
	var active = {};        // cue name -> { stop() }: one of each at a time
	var ambient = null;
	var ringingFor = null;  // the call currently ringing (or already rung)
	var log = [];           // playback events, for testing (see docs/audio.md)
	var unlocked = false;   // true after the player's first click or key press

	function note(event, name) {
		log.push({ t: Date.now(), event: event, name: name });
		if (log.length > 200) { log.shift(); }
	}
	function s(name) {
		try { return settings[name] === undefined ? D[name] : settings[name]; } catch (e) { return D[name]; }
	}

	/* ---- Sound settings (SugarCube Setting API: stored in browser storage) ---- */
	try {
		Setting.addHeader('Sound', 'All sound is optional. Everything you hear is also shown as text.');
		Setting.addToggle('audioMaster', { label: 'Sound on', default: D.audioMaster, onChange: apply });
		Setting.addRange('audioMasterVolume', { label: 'Overall volume', min: 0, max: 100, step: 10, default: D.audioMasterVolume, onChange: apply });
		Setting.addToggle('audioAmbient', { label: 'Office ambience (room tone, clock, electrical hum)', default: D.audioAmbient, onChange: apply });
		Setting.addRange('audioAmbientVolume', { label: 'Ambience volume', min: 0, max: 100, step: 10, default: D.audioAmbientVolume, onChange: apply });
		Setting.addToggle('audioEffects', { label: 'Sound effects (telephone, paper, machines)', default: D.audioEffects, onChange: apply });
		Setting.addRange('audioEffectsVolume', { label: 'Effects volume', min: 0, max: 100, step: 10, default: D.audioEffectsVolume, onChange: apply });
		Setting.addToggle('audioPronounce', { label: 'Pronunciation buttons in the Dictionary (synthesized voice)', default: D.audioPronounce, onChange: apply });
	} catch (e) { /* no settings: defaults apply */ }

	/* ---- Audio context, created on the first click or key press ---- */
	function ensure() {
		if (!unlocked) { return null; }
		if (ctx) {
			if (ctx.state === 'suspended') { ctx.resume().catch(function () {}); }
			return ctx;
		}
		var AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) { return null; }
		try {
			ctx = new AC();
			bus.master = ctx.createGain();
			bus.master.connect(ctx.destination);
			bus.ambient = ctx.createGain();
			bus.ambient.connect(bus.master);
			bus.sfx = ctx.createGain();
			bus.sfx.connect(bus.master);
			note('init', ctx.state);
		} catch (e) { ctx = null; }
		return ctx;
	}
	function vol(x) { return Math.max(0, Math.min(100, Number(x) || 0)) / 100; }

	/* Apply the settings to the gain stages; start or stop the ambience. */
	function apply() {
		try { applyNow(); } catch (e) { note('error', String(e)); }
	}
	function applyNow() {
		if (!ctx) { refreshSayButtons(); return; }
		var t = ctx.currentTime;
		bus.master.gain.setTargetAtTime(s('audioMaster') ? vol(s('audioMasterVolume')) : 0, t, 0.05);
		bus.ambient.gain.setTargetAtTime(vol(s('audioAmbientVolume')) * 0.5, t, 0.3);
		bus.sfx.gain.setTargetAtTime(vol(s('audioEffectsVolume')), t, 0.05);
		if (s('audioMaster') && s('audioAmbient')) { startAmbient(); } else { stopAmbient(); }
		if (!s('audioMaster') || !s('audioEffects')) { stopEffects(); }
		if (!s('audioMaster') || !s('audioPronounce')) { stopSpeech(); }
		refreshSayButtons();
	}

	/* ---- Building blocks ---- */
	function noiseBuffer(seconds, brown) {
		var len = Math.floor(ctx.sampleRate * seconds);
		var buf = ctx.createBuffer(1, len, ctx.sampleRate);
		var d = buf.getChannelData(0);
		var last = 0;
		for (var i = 0; i < len; i++) {
			var w = Math.random() * 2 - 1;
			if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else { d[i] = w; }
		}
		return buf;
	}
	function envGain(t0, attack, hold, release, peak) {
		var g = ctx.createGain();
		g.gain.setValueAtTime(0, t0);
		g.gain.linearRampToValueAtTime(peak, t0 + attack);
		g.gain.setValueAtTime(peak, t0 + attack + hold);
		g.gain.linearRampToValueAtTime(0, t0 + attack + hold + release);
		return g;
	}
	function noiseBurst(out, t0, dur, type, freq, q, peak) {
		var src = ctx.createBufferSource();
		src.buffer = noiseBuffer(dur + 0.05, false);
		var f = ctx.createBiquadFilter();
		f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
		var g = envGain(t0, Math.min(0.01, dur / 4), dur * 0.3, dur * 0.7, peak);
		src.connect(f); f.connect(g); g.connect(out);
		src.start(t0); src.stop(t0 + dur + 0.05);
		return [src];
	}
	function tone(out, t0, dur, freq, type, peak) {
		var o = ctx.createOscillator();
		o.type = type || 'sine'; o.frequency.value = freq;
		var g = envGain(t0, 0.005, dur * 0.2, dur * 0.8, peak);
		o.connect(g); g.connect(out);
		o.start(t0); o.stop(t0 + dur + 0.02);
		return [o];
	}

	/* ---- Effects. Each returns its sources; at most one of each plays at a time. ---- */
	var SYNTH = {
		/* Receiver lifted: a plastic click and a low knock. */
		lift: function (out, t) { return noiseBurst(out, t, 0.04, 'highpass', 2500, 0.7, 0.5).concat(tone(out, t + 0.02, 0.08, 140, 'sine', 0.35)); },
		/* A sheet of paper turned over: band-limited noise with a flutter. */
		paper: function (out, t) {
			var srcs = [];
			for (var i = 0; i < 3; i++) { srcs = srcs.concat(noiseBurst(out, t + i * 0.07 + Math.random() * 0.03, 0.09, 'bandpass', 3500 + Math.random() * 1500, 0.8, 0.18)); }
			return srcs;
		},
		/* Typewriter: a run of key strikes, then the carriage bell. */
		typewriter: function (out, t) {
			var srcs = [];
			var at = t;
			for (var i = 0; i < 16; i++) {
				at += 0.08 + Math.random() * 0.07;
				srcs = srcs.concat(noiseBurst(out, at, 0.025, 'bandpass', 1800, 1.5, 0.45), tone(out, at, 0.03, 220, 'square', 0.04));
			}
			return srcs.concat(tone(out, at + 0.2, 0.9, 2093, 'sine', 0.12));
		},
		/* Desk drawer: a wooden slide, then the lock. */
		drawer: function (out, t) { return noiseBurst(out, t, 0.5, 'lowpass', 600, 0.7, 0.35).concat(noiseBurst(out, t + 0.6, 0.03, 'highpass', 3000, 1, 0.5)); },
		/* Shredder: a motor and paper being torn, fading in and out over a few seconds. */
		shredder: function (out, t) {
			var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 58;
			var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
			var g = envGain(t, 0.6, 2.2, 1.2, 0.12);
			o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 4.1);
			return [o].concat(noiseBurst(out, t + 0.5, 3.0, 'bandpass', 1200, 0.6, 0.16));
		},
		/* Terminal: a short, low beep when a search is entered. */
		beep: function (out, t) { return tone(out, t, 0.08, 660, 'square', 0.05); },
		/* A Soviet desk telephone bell: a struck double bell, at most three rings. */
		ring: function (out, t) {
			var srcs = [];
			for (var r = 0; r < 3; r++) {
				var t0 = t + r * 3.0;
				for (var k = 0; k < 24; k++) {
					var tk = t0 + k * 0.045;
					srcs = srcs.concat(tone(out, tk, 0.04, 1180, 'triangle', 0.12), tone(out, tk + 0.02, 0.04, 940, 'triangle', 0.1));
				}
			}
			return srcs;
		}
	};

	function play(cue) {
		if (!SYNTH[cue] || !s('audioMaster') || !s('audioEffects')) { return false; }
		if (!ensure()) { return false; }
		stop(cue); // never stack the same effect
		try {
			var srcs = SYNTH[cue](bus.sfx, ctx.currentTime + 0.02);
			active[cue] = { stop: function () { srcs.forEach(function (x) { try { x.stop(); } catch (e) {} }); } };
			note('play', cue);
			return true;
		} catch (e) { return false; }
	}
	function stop(cue) {
		if (active[cue]) { active[cue].stop(); delete active[cue]; note('stop', cue); }
	}
	function stopEffects() { Object.keys(active).forEach(stop); }

	/* ---- Ambience: room tone, mains hum (50 Hz), and a wall clock ---- */
	function startAmbient() {
		if (ambient || !ensure()) { return; }
		try {
			var room = ctx.createBufferSource(); room.buffer = noiseBuffer(4, true); room.loop = true;
			var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
			var roomGain = ctx.createGain(); roomGain.gain.value = 0.25;
			room.connect(lp); lp.connect(roomGain); roomGain.connect(bus.ambient);
			var hum = ctx.createOscillator(); hum.frequency.value = 50;
			var hum2 = ctx.createOscillator(); hum2.frequency.value = 100;
			var humGain = ctx.createGain(); humGain.gain.value = 0.012;
			hum.connect(humGain); hum2.connect(humGain); humGain.connect(bus.ambient);
			/* Two seconds of tick-tock, looped. */
			var len = ctx.sampleRate * 2;
			var tb = ctx.createBuffer(1, len, ctx.sampleRate);
			var d = tb.getChannelData(0);
			[0, ctx.sampleRate].forEach(function (start, n) {
				for (var i = 0; i < 300; i++) { d[start + i] = (Math.random() * 2 - 1) * Math.exp(-i / 60) * (n ? 0.22 : 0.3); }
			});
			var tick = ctx.createBufferSource(); tick.buffer = tb; tick.loop = true;
			var tf = ctx.createBiquadFilter(); tf.type = 'bandpass'; tf.frequency.value = 2400;
			var tg = ctx.createGain(); tg.gain.value = 0.35;
			tick.connect(tf); tf.connect(tg); tg.connect(bus.ambient);
			var srcs = [room, hum, hum2, tick];
			srcs.forEach(function (x) { x.start(); });
			ambient = { stop: function () { srcs.forEach(function (x) { try { x.stop(); } catch (e) {} }); } };
			note('play', 'ambient');
		} catch (e) { ambient = null; }
	}
	function stopAmbient() {
		if (ambient) { ambient.stop(); ambient = null; note('stop', 'ambient'); }
	}

	/* ---- Pronunciation (browser speech synthesis, Russian voices only) ---- */
	var synth = window.speechSynthesis || null;
	function russianVoice() {
		try { return synth ? setup.pickRussianVoice(synth.getVoices()) : null; } catch (e) { return null; }
	}
	function stopSpeech() { try { if (synth) { synth.cancel(); } } catch (e) {} }
	function speak(id) {
		var g = setup.glossary[id];
		var voice = russianVoice();
		if (!g || !voice || !setup.pronounceable(id) || !s('audioMaster') || !s('audioPronounce')) { return false; }
		try {
			stopSpeech(); // one word at a time
			var u = new window.SpeechSynthesisUtterance(g.ru);
			u.voice = voice;
			u.lang = voice.lang;
			u.rate = 0.85;
			u.volume = vol(s('audioMasterVolume'));
			synth.speak(u);
			note('speak', id);
			return true;
		} catch (e) { return false; }
	}

	/* The Dictionary's pronunciation buttons are shown only when they can work; otherwise
	   a note says why (no Russian voice on this device, or the setting is off). */
	function refreshSayButtons() {
		try { refreshSayButtonsNow(); } catch (e) { note('error', String(e)); }
	}
	function refreshSayButtonsNow() {
		var status = $('.dict-voice');
		if (!status.length) { return; }
		var voice = russianVoice();
		var on = s('audioMaster') && s('audioPronounce');
		$('.say-btn').prop('hidden', !(voice && on));
		if (!synth) { status.text('Pronunciation is not available: this browser has no speech synthesis.'); }
		else if (!on) { status.text('Pronunciation is turned off in Sound settings.'); }
		else if (!voice) { status.text('Pronunciation is not available: this device has no Russian voice installed. (The game will not use a voice for another language.)'); }
		else { status.text('Pronunciation: ▶ plays a computer-synthesized Russian voice (“' + voice.name + '”, ' + voice.lang + '), not a recording of a native speaker. Synthesized voices can stress words wrongly; the marked stress in the Dictionary is the reference.'); }
	}
	if (synth && typeof synth.addEventListener === 'function') { synth.addEventListener('voiceschanged', refreshSayButtons); }
	$(document).on('click', '.say-btn', function (ev) {
		ev.preventDefault();
		try { ensure(); speak($(this).attr('data-term')); } catch (e) { note('error', String(e)); }
	});

	/* ---- Hooks ---- */
	/* Unlock on the first click or key press (autoplay rules), then apply settings. */
	function unlock() {
		unlocked = true;
		try { if (ensure()) { apply(); } } catch (e) { note('error', String(e)); }
		$(document).off('pointerdown keydown', unlock);
	}
	$(document).on('pointerdown keydown', unlock);

	/* Leaving a passage stops its effects (the bell keeps ringing only while the call
	   is pending; see below). */
	/* Every hook is guarded: a failure in sound must never stop the story. */
	$(document).on(':passageinit', function () {
		try {
			Object.keys(active).forEach(function (cue) { if (cue !== 'ring') { stop(cue); } });
			stopSpeech();
		} catch (e) { note('error', String(e)); }
	});
	$(document).on(':passagedisplay', function (ev) {
		try {
			var v = State.variables;
			if (setup.audioShouldRing(v)) {
				if (ringingFor !== v.phone.passage) { ringingFor = v.phone.passage; play('ring'); }
			} else {
				ringingFor = null;
				stop('ring');
			}
			var cue = setup.audioCueFor(ev.passage.title, ev.passage.tags, v);
			if (cue) { play(cue); }
			refreshSayButtons();
		} catch (e) { note('error', String(e)); }
	});

	setup.audio = {
		play: play,
		stop: stop,
		stopEffects: stopEffects,
		speak: speak,
		apply: apply,
		russianVoice: russianVoice,
		state: function () { return { context: ctx ? ctx.state : 'none', ambient: !!ambient, active: Object.keys(active), log: log.slice() }; },
		openSettings: function () { try { UI.settings(); } catch (e) {} }
	};
}());
