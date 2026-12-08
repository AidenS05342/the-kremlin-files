/*
 * The Scapegoat ending: what the investigator's file holds, and how the people around
 * Volkov respond. Node-safe: references only `setup`. Mechanics reference:
 * docs/mechanics.md §9.
 *
 * The ending itself is decided exactly as before, at A3_Exit (setup.resolveEnding:
 * exposure at or above setup.EXPOSURE_THRESHOLD). The Scapegoat sequence that follows
 * (Scapegoat_Questioning, September 1991 → Epilogue_Scapegoat, December 1991) only
 * describes it. Its one choice, how Volkov answers the investigator, changes nothing
 * mechanical and cannot leave the ending.
 *
 * The two passages read the game state ONLY through setup.scapegoatCircumstances (and
 * the answer it records); a test enforces this. Every reachable variation of the
 * sequence is therefore one distinct list of circumstance keys, which lets the path
 * simulation check all of them exhaustively without exploring them as new states.
 */
(function () {
	'use strict';

	setup.SCAPEGOAT_ANSWERS = ['account', 'minimal', 'instructions', 'question'];

	/* How Volkov answers the investigator. Narrative only. */
	setup.answerInvestigator = function (v, answer) {
		if (setup.SCAPEGOAT_ANSWERS.indexOf(answer) === -1) {
			throw new Error('answerInvestigator: unknown answer "' + answer + '"');
		}
		v.flags.scapegoatAnswer = answer;
	};

	/* What the file says, and who says what, built only from what the player did. */
	setup.scapegoatCircumstances = function (v) {
		var f = v.flags;
		var p = setup.packet(v);
		var d = f.finalDecision;
		var out = ['decision-' + d];

		/* The packet */
		if (d === 'kept') { out.push(setup.packetHeld(v) === 'copy' ? 'heldCopy' : 'heldOriginal'); }
		else if (d === 'disclosed') { out.push(p.original === 'disclosed' ? 'originalGiven' : 'copyGiven'); }
		else if (d === 'surrendered') { out.push(f.handedPersonally ? 'handedPersonally' : 'surrenderedEarly'); }
		else { out.push(f.shreddedOriginal ? 'shreddedHimself' : 'boxTwelve'); }
		if (f.packetReturned) { out.push('returnedByRudin'); }
		if (p.copy !== 'none') { out.push('copyTyped'); }
		if (f.hidCopy) { out.push('hidCopy'); }

		/* The records in the investigator's folder */
		if (f.serviceGate) { out.push('serviceGate'); }
		else { out.push(d === 'kept' || d === 'disclosed' ? 'listAtDoor' : 'listOfStaff'); }
		if (f.signedForPacket) { out.push('restrictedRegister'); }
		if (f.rudinSigned) { out.push('rudinRequest'); }
		if (f.rudinNamedYou) { out.push('rudinNotebook'); }
		if (f.signedAct) { out.push('destructionRecord'); }
		if (f.reportedBelova) { out.push('belovaReport'); } else if (f.confessedBelova) { out.push('belovaConfession'); }
		if (f.showedMarkova) { out.push('boulevard'); }
		if (d === 'disclosed' && !f.markovaProtects) { out.push('printedName'); }

		/* Rudin: protects himself, tries to protect Volkov, or says as little as he can */
		var rudin = f.rudinNamedYou || v.trust.rudin <= -1 ? 'rudinBlames' : f.rudinProtected || v.trust.rudin >= 2 ? 'rudinTried' : 'rudinSilent';
		out.push(rudin);
		if (rudin === 'rudinBlames' && f.a1Brief === 'questioned') { out.push('legalQuestionRecorded'); }
		if (rudin === 'rudinBlames' && f.liedToRudin) { out.push('lieRecorded'); }
		if (f.askedWhoWrote) { out.push('askedWhoWrote'); }

		/* Zaitsev: the register can speak for Volkov, if Zaitsev will let it */
		if (f.gaveRegister) { out.push('zaitsevRegister'); }
		else if (v.trust.zaitsev >= 1 && !f.fedIndex) { out.push('zaitsevConfirms'); }
		else { out.push('zaitsevSilent'); }
		if (f.promisedZaitsev) { out.push('promisedZaitsev'); }

		/* Belova */
		if (f.reportedBelova || f.confessedBelova) { out.push('belovaBetrayed'); }
		else if (f.toldBelova && v.trust.belova >= 1) { out.push('belovaStatement'); }
		else { out.push('belovaDistant'); }

		/* Markova */
		if (d === 'disclosed') { out.push(f.markovaProtects ? 'markovaKeptName' : 'markovaPrinted'); }
		else if (f.markovaContact) { out.push('markovaNoDocument'); }

		/* Sergei */
		if (f.aideContact) { out.push(d === 'kept' ? 'sergeiCalled' : 'sergeiPromiseBroken'); }
		else if (f.aideRefused) { out.push('sergeiRefused'); }

		/* Volkov's own motives, as the file cannot quite decide them */
		var lean = setup.leaningKey(v);
		out.push(lean === 'torn' || lean === 'undecided' ? 'mixed' : 'lean-' + lean);

		if (f.scapegoatAnswer) { out.push('answer-' + f.scapegoatAnswer); }
		return out;
	};
}());
