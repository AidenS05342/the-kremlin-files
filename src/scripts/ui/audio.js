/*
 * Audio (browser only). Optional sound: office ambience and a few effects.
 * Documentation: docs/audio.md. (Synthesized Russian pronunciation was removed after
 * manual testing in December 2026: the device voices mispronounced words.)
 *
 * - Every sound is synthesized here with the Web Audio API. There are no audio files:
 *   nothing to license, nothing to download, nothing for GitHub Pages to serve. The
 *   sounds are reconstructions, not recordings from 1991.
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
			/* A level meter on the output, read-only, for checking loudness (docs/audio.md). */
			bus.meter = ctx.createAnalyser();
			bus.meter.fftSize = 2048;
			bus.master.connect(bus.meter);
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
		if (!ctx) { return; }
		var t = ctx.currentTime;
		bus.master.gain.setTargetAtTime(s('audioMaster') ? vol(s('audioMasterVolume')) : 0, t, 0.05);
		bus.ambient.gain.setTargetAtTime(vol(s('audioAmbientVolume')), t, 0.3);
		bus.sfx.gain.setTargetAtTime(vol(s('audioEffectsVolume')), t, 0.05);
		if (s('audioMaster') && s('audioAmbient')) { startAmbient(); } else { stopAmbient(); }
		if (!s('audioMaster') || !s('audioEffects')) { stopEffects(); }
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

	/* ---- Ambience: room tone, mains hum (50 Hz and its harmonics), and a wall clock ----
	   Tuned in December 2026 after manual testing found it inaudible: the room tone was
	   filtered below 380 Hz and the hum was a pure 50/100 Hz tone, both largely below what
	   laptop and phone speakers reproduce, and the whole bus was halved. The room tone is
	   now 120–1200 Hz, the hum carries audible harmonics, and the clock ticks louder; at the
	   default settings the ambience sits a few decibels under the sound effects. */
	function startAmbient() {
		if (ambient || !ensure()) { return; }
		try {
			var room = ctx.createBufferSource(); room.buffer = noiseBuffer(4, true); room.loop = true;
			var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 120;
			var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200;
			var roomGain = ctx.createGain(); roomGain.gain.value = 0.25;
			room.connect(hp); hp.connect(lp); lp.connect(roomGain); roomGain.connect(bus.ambient);
			var humGain = ctx.createGain(); humGain.gain.value = 1;
			humGain.connect(bus.ambient);
			var hums = [[50, 0.010], [100, 0.010], [150, 0.006], [200, 0.004]].map(function (h) {
				var o = ctx.createOscillator(); o.frequency.value = h[0];
				var g = ctx.createGain(); g.gain.value = h[1];
				o.connect(g); g.connect(humGain);
				return o;
			});
			/* Two seconds of tick-tock, looped. */
			var len = ctx.sampleRate * 2;
			var tb = ctx.createBuffer(1, len, ctx.sampleRate);
			var d = tb.getChannelData(0);
			[0, ctx.sampleRate].forEach(function (start, n) {
				for (var i = 0; i < 900; i++) { d[start + i] = (Math.random() * 2 - 1) * Math.exp(-i / 150) * (n ? 0.22 : 0.3); }
			});
			var tick = ctx.createBufferSource(); tick.buffer = tb; tick.loop = true;
			var tf = ctx.createBiquadFilter(); tf.type = 'bandpass'; tf.frequency.value = 2400;
			var tg = ctx.createGain(); tg.gain.value = 0.6;
			tick.connect(tf); tf.connect(tg); tg.connect(bus.ambient);
			var srcs = [room, tick].concat(hums);
			srcs.forEach(function (x) { x.start(); });
			ambient = { stop: function () { srcs.forEach(function (x) { try { x.stop(); } catch (e) {} }); } };
			note('play', 'ambient');
		} catch (e) { ambient = null; }
	}
	function stopAmbient() {
		if (ambient) { ambient.stop(); ambient = null; note('stop', 'ambient'); }
	}

	/* Output level of the last ~40 ms (RMS and peak, in dBFS), for checking loudness. */
	function level() {
		if (!ctx || !bus.meter) { return null; }
		var a = new Float32Array(bus.meter.fftSize);
		bus.meter.getFloatTimeDomainData(a);
		var sum = 0, peak = 0;
		for (var i = 0; i < a.length; i++) { sum += a[i] * a[i]; peak = Math.max(peak, Math.abs(a[i])); }
		var db = function (x) { return x > 0 ? Math.round(20 * Math.log10(x) * 10) / 10 : -Infinity; };
		return { rms: db(Math.sqrt(sum / a.length)), peak: db(peak) };
	}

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
		} catch (e) { note('error', String(e)); }
	});

	setup.audio = {
		play: play,
		stop: stop,
		stopEffects: stopEffects,
		apply: apply,
		level: level,
		state: function () { return { context: ctx ? ctx.state : 'none', ambient: !!ambient, active: Object.keys(active), log: log.slice() }; },
		openSettings: function () { try { UI.settings(); } catch (e) {} }
	};
}());
