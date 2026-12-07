/*
 * Political alignment (loyalty / reform / survival) and character relationships.
 * Node-safe: references only `setup`. Mechanics reference: docs/mechanics.md.
 *
 * Alignment is never shown as numbers and never chooses the ending. It colours
 * descriptions and opens a few extra opportunities once a motivation is strong
 * (setup.COMMITTED). Several motivations can be strong at once.
 */
(function () {
	'use strict';

	var PULLS = ['loyalty', 'reform', 'survival'];

	/* A motivation is "committed" at this tally: about three choices made for it. */
	setup.COMMITTED = 3;

	setup.committed = function (v, which) {
		return v.pulls[which] >= setup.COMMITTED;
	};

	/* The player's leaning: the strongest motivation if it leads clearly, 'torn'
	   between the two strongest if they are level, or 'undecided' early on. */
	setup.leaning = function (v) {
		var ranked = PULLS.slice().sort(function (a, b) { return v.pulls[b] - v.pulls[a]; });
		var top = v.pulls[ranked[0]];
		var second = v.pulls[ranked[1]];
		if (top < 2) { return { main: null, second: null, torn: false }; }
		return { main: ranked[0], second: ranked[1], torn: top === second };
	};

	/* How a character regards Volkov, in words: warm (>= 2), friendly (1), neutral (0),
	   cool (-1), hostile (<= -2). Texts in setup.relationTexts. */
	setup.regard = function (v, who) {
		var t = v.trust[who];
		return t >= 2 ? 'warm' : t === 1 ? 'friendly' : t === 0 ? 'neutral' : t === -1 ? 'cool' : 'hostile';
	};

	/* Notebook lines about the people Volkov has dealt with. From Act I on he has met
	   Rudin, Belova and Zaitsev; Markova only if she rang. */
	setup.peopleNotes = function (v) {
		if (v.act === 'prologue') { return []; }
		var out = ['rudin', 'belova', 'zaitsev'].map(function (who) {
			return setup.relationTexts[who][setup.regard(v, who)];
		});
		if (v.flags.markovaContact) {
			out.push(setup.relationTexts.markova[v.flags.markovaViaBelova ? 'viaBelova' : setup.regard(v, 'markova')]);
		} else if (v.flags.markovaRefused) {
			out.push(setup.relationTexts.markova.refused);
		}
		return out;
	};

	/* ---- Packet 7/С in Act I: four ways in, so no player is locked out ----
	   terminal search with both clues (attentive), Zaitsev (trust >= 1), Rudin's
	   signature (trust >= 2), or signing for the card under his own name (always
	   possible, but it puts Volkov's name in the restricted register). */
	setup.packetAccess = function (v) {
		var needed = v.tray.indexOf('d4') === -1 && !(v.docs.d4 && v.docs.d4.seen);
		return {
			zaitsev: needed && v.trust.zaitsev >= 1 && !v.flags.zaitsevPulled,
			rudin: needed && v.trust.rudin >= 2 && !v.flags.rudinSigned,
			sign: needed
		};
	};

	setup.takePacketWithRudin = function (v) {
		v.flags.rudinSigned = true;
		if (v.tray.indexOf('d4') === -1) { v.tray.push('d4'); }
	};

	setup.signForPacket = function (v) {
		v.flags.signedForPacket = true;
		setup.addExposure(v, 1);
		if (v.tray.indexOf('d4') === -1) { v.tray.push('d4'); }
	};

	/* ---- Belova as intermediary ----
	   Markova rings only if Belova trusts Volkov after her Act I call. If he then
	   turned Markova away, Belova can still put them back in touch, but only if she
	   trusts him a great deal (>= 2). */
	setup.belovaCanReconnect = function (v) {
		return !!v.flags.markovaRefused && !v.flags.markovaContact && v.trust.belova >= 2;
	};

	/* ---- Zaitsev's help in Act II ----
	   With his trust (>= 2) he hands Volkov the key to box twelve: taking the packet
	   back out leaves no trace. */
	setup.zaitsevKey = function (v) {
		return v.trust.zaitsev >= 2;
	};

	/* ---- Rudin in Act III ----
	   protects: with his trust (>= 2) he keeps Volkov's name off his list if Volkov
	   does as the Party asks. names: if Volkov has lost his trust (<= -1) and defies
	   him, Rudin writes Volkov's name down. */
	setup.rudinStance = function (v) {
		if (v.trust.rudin >= 2) { return 'protects'; }
		if (v.trust.rudin <= -1) { return 'names'; }
		return 'neutral';
	};

	/* Opportunities in Act III opened by a strong motivation (not by the strongest). */
	setup.alignmentOptions = function (v) {
		var evidence = setup.hasEvidence(v);
		return {
			handToRudin: setup.committed(v, 'loyalty') && evidence,
			askWhoWrote: setup.committed(v, 'reform') && !v.flags.askedWhoWrote,
			serviceGate: setup.committed(v, 'survival') && evidence
		};
	};

	/* Reform: Volkov asks Rudin who wrote the list. Only a Rudin who already
	   distrusts him writes the question down. */
	setup.askWhoWrote = function (v) {
		v.flags.askedWhoWrote = true;
		setup.addPull(v, 'reform', 1);
		if (setup.rudinStance(v) === 'names') { setup.addExposure(v, 1); }
	};

	/* Witness: how the disclosure plays out (for the Witness narrative phase). */
	setup.witnessCircumstances = function (v) {
		var p = setup.packet(v);
		var out = [p.original === 'disclosed' ? 'originalGiven' : 'copyGiven'];
		if (v.flags.markovaViaBelova) { out.push('viaBelova'); }
		out.push(v.trust.markova >= 2 ? 'markovaTrusts' : v.trust.markova <= 0 ? 'markovaWary' : 'markovaWilling');
		if (v.flags.pressArranged) { out.push('arrangedEarly'); }
		if (v.flags.askedWhoWrote) { out.push('askedWhoWrote'); }
		if (v.flags.toldBelova) { out.push('belovaCorroborates'); }
		if (v.flags.markovaProtects) { out.push('sourceProtected'); }
		return out;
	};

	/* The leaning as a circumstance key, for ending texts. */
	setup.leaningKey = function (v) {
		var l = setup.leaning(v);
		if (!l.main) { return 'undecided'; }
		return l.torn ? 'torn' : l.main;
	};
}());
