/*
 * The Loyalist storyline: Volkov's choices with Rudin in Act II, the shredding in
 * Act III, and the circumstances the Loyalist epilogue reads. Node-safe: references
 * only `setup`. Mechanics reference: docs/mechanics.md §8.
 *
 * Everything here uses the existing variables (trust, pulls, exposure, flags, the
 * packet's state). Nothing here decides the ending: the final decision is still made
 * at Rudin's order (setup.decideFinal), and exposure can still make it the Scapegoat.
 *
 *   Act II, Rudin's office (A2_Rudin)        setup.answerRudin: nobody | copy | belova
 *   Act II, the margin (A2_Rudin_Margin)     setup.pledgeToRudin: party | man | question
 *   Act III, before the order (A3_Order)     setup.rudinReturnsPacket (a trusted Volkov is
 *                                            handed the packet to shred himself)
 *   Act III, the shredder (A3_Shredder)      setup.cardIndex: saved | fed
 *   Act III, the record (A3_Act)             setup.signAct: signed | refused
 */
(function () {
	'use strict';

	/* ---- Act II: "Who else has seen it? Are there copies?" ----
	   nobody: if Volkov has a carbon copy, he keeps it and Rudin does not know.
	   copy:   he hands over the carbon copy as well: Rudin now knows he copied a secret
	           file (+1 exposure, as since Phase 3), and values the honesty (+1 trust).
	   belova: he tells Rudin he told Irina Belova about the draft on Monday (and, if he
	           has a carbon copy, says nothing about it). */
	setup.rudinAnswers = function (v) {
		return {
			nobody: true,
			copy: setup.packet(v).copy === 'concealed',
			belova: !!v.flags.toldBelova && !v.flags.reportedBelova
		};
	};

	setup.answerRudin = function (v, answer) {
		var open = setup.rudinAnswers(v)[answer];
		if (open === undefined) { throw new Error('answerRudin: unknown answer "' + answer + '"'); }
		if (!open) { return false; }
		if (answer === 'nobody') {
			if (setup.packet(v).copy === 'concealed') {
				v.flags.hidCopy = true;
				setup.addPull(v, 'survival', 1);
			}
		} else if (answer === 'copy') {
			setup.movePacket(v, 'copy', 'surrendered');
			setup.addExposure(v, 1);
			setup.adjustTrust(v, 'rudin', 1);
			setup.addPull(v, 'loyalty', 1);
		} else {
			v.flags.confessedBelova = true;
			setup.adjustTrust(v, 'rudin', 1);
			setup.adjustTrust(v, 'belova', -2);
			setup.addPull(v, 'loyalty', 1);
		}
		/* Any answer but the copy itself leaves a carbon copy in the drawer, unknown to Rudin. */
		if (answer !== 'copy' && setup.packet(v).copy === 'concealed') { v.flags.hidCopy = true; }
		v.flags.rudinAnswer = answer;
		return true;
	};

	/* ---- Act II: Rudin's initials in the margin ----
	   party:    "It belongs to the Party, not to either of us": loyalty to the institution
	             against the man (Rudin -1).
	   man:      "I never saw the margin": loyalty to Rudin himself (Rudin +1), which
	             is also self-protection.
	   question: "Who gave it to you to initial?": questioning authority; costs Rudin's
	             regard unless he already trusts Volkov a great deal. */
	setup.RUDIN_PLEDGES = ['party', 'man', 'question'];

	setup.pledgeToRudin = function (v, pledge) {
		if (setup.RUDIN_PLEDGES.indexOf(pledge) === -1) {
			throw new Error('pledgeToRudin: unknown pledge "' + pledge + '"');
		}
		if (pledge === 'party') {
			setup.addPull(v, 'loyalty', 1);
			setup.adjustTrust(v, 'rudin', -1);
		} else if (pledge === 'man') {
			setup.addPull(v, 'survival', 1);
			setup.adjustTrust(v, 'rudin', 1);
		} else {
			setup.addPull(v, 'reform', 1);
			if (setup.rudinStance(v) !== 'protects') { setup.adjustTrust(v, 'rudin', -1); }
		}
		v.flags.rudinPledge = pledge;
	};

	/* ---- Act III: the packet comes back ----
	   On Friday a Rudin who trusts Volkov (setup.rudinStance: protects) has forty other
	   things to destroy, and hands the packet Volkov surrendered on Tuesday back to him
	   to shred himself. For the first time since Tuesday Volkov holds it again, and every
	   final choice that needs the file opens. Once only. */
	setup.rudinWillReturn = function (v) {
		var p = setup.packet(v);
		return v.flags.route === 'loyalist' && !v.flags.packetReturned && !v.flags.finalDecision &&
			p.original === 'surrendered' && setup.rudinStance(v) === 'protects';
	};

	setup.rudinReturnsPacket = function (v) {
		if (!setup.rudinWillReturn(v)) { return false; }
		v.flags.packetReturned = true;
		setup.movePacket(v, 'original', 'concealed');
		if (setup.packet(v).copy === 'surrendered') { setup.movePacket(v, 'copy', 'concealed'); }
		return true;
	};

	/* ---- Act III: the card index ----
	   Zaitsev asks Volkov (only if he trusts him) to help carry the card index out
	   instead of shredding it: saved (Zaitsev +1) or fed to the shredder as ordered
	   (Zaitsev -1, loyalty +1). */
	setup.cardIndex = function (v, choice) {
		if (choice === 'saved') {
			v.flags.savedIndex = true;
			setup.adjustTrust(v, 'zaitsev', 1);
		} else if (choice === 'fed') {
			v.flags.fedIndex = true;
			setup.adjustTrust(v, 'zaitsev', -1);
			setup.addPull(v, 'loyalty', 1);
		} else {
			throw new Error('cardIndex: unknown choice "' + choice + '"');
		}
	};

	/* ---- Act III: the record of destruction ----
	   Rudin asks Volkov to sign as witness to the destruction of the sector's special
	   correspondence. Signing binds him to Rudin (+1) and puts his name on a paper
	   investigators may read (+1 exposure); refusing costs Rudin's regard (-1). */
	setup.signAct = function (v, sign) {
		if (sign) {
			v.flags.signedAct = true;
			setup.adjustTrust(v, 'rudin', 1);
			setup.addExposure(v, 1);
		} else {
			v.flags.refusedAct = true;
			setup.adjustTrust(v, 'rudin', -1);
		}
	};

	/* How the Loyalist ending plays out: keys for Epilogue_Loyalist. */
	setup.loyalistCircumstances = function (v) {
		var out = [];
		var p = setup.packet(v);
		if (v.flags.handedPersonally) { out.push('handedPersonally'); }
		else if (v.flags.finalDecision === 'surrendered') { out.push('surrenderedEarly'); }
		else if (v.flags.packetReturned) { out.push('returnedByRudin'); }
		else { out.push('shreddedHimself'); }
		if (v.flags.rudinProtected) { out.push('rudinProtected'); }
		out.push('leaning-' + setup.leaningKey(v));
		if (v.trust.rudin >= 2) { out.push('rudinVouches'); } else if (v.trust.rudin <= -1) { out.push('rudinDistrusts'); }
		if (v.flags.reportedBelova) { out.push('reportedBelova'); }
		if (v.flags.confessedBelova) { out.push('confessedBelova'); }
		if (v.trust.zaitsev >= 2) { out.push('zaitsevAlly'); }
		if (p.copy !== 'none') { out.push('copyExisted'); }
		if (v.flags.hidCopy) { out.push('hidCopy'); }
		if (p.copy === 'surrendered') { out.push('copyToRudin'); }
		if (v.flags.rudinPledge) { out.push('pledge-' + v.flags.rudinPledge); }
		out.push(v.flags.savedIndex ? 'indexSaved' : v.flags.fedIndex ? 'indexFed' : 'indexAlone');
		if (v.flags.signedAct) { out.push('signedAct'); } else if (v.flags.refusedAct) { out.push('refusedAct'); }
		if (v.flags.toldRudin) { out.push('toldRudin'); } else if (v.flags.liedToRudin) { out.push('liedToRudin'); }
		return out;
	};
}());
