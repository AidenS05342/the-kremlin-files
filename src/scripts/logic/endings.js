/*
 * Packet 7/С, the major decisions about it, and ending resolution.
 * Node-safe: references only `setup`. Every helper takes State.variables as `v`.
 *
 * Design (docs/superpowers/specs/2026-11-18-kremlin-files-design.md §8): at the end of
 * Act III, exposure at or above the threshold means the Scapegoat, whatever the player
 * chose. Otherwise the ending follows the final decision about the documents, and each
 * final decision is offered only if its document and contact conditions are met.
 * The Loyalist is a decision too (shredding or surrendering the packet as directed),
 * not a fallback: a state with no valid decision goes to a recovery page.
 *
 *   Act I evening (A1_Evening)  setup.decideFiling: filed | kept | copied
 *   Act II archive (A2_Archive) setup.decideRoute:  insurance | press | rudin
 *   Act III order (A3_Order)    setup.decideFinal: kept | disclosed | comply
 *   Act III exit (A3_Exit)      setup.resolveEnding → setup.endingPassage
 *
 * Every route reaches its ending through A3_Exit; no story passage links to an ending
 * directly (a test enforces this).
 */
(function () {
	'use strict';

	/* Where the original packet is, and where Volkov's carbon copy is (if he typed one).
	   concealed = in his drawer or briefcase, i.e. in his possession. */
	setup.PACKET_ORIGINAL = ['tray', 'registry', 'concealed', 'surrendered', 'destroyed', 'disclosed'];
	setup.PACKET_COPY = ['none', 'concealed', 'surrendered', 'destroyed', 'disclosed'];

	/* Ending id → the ending's first passage. The Scapegoat ending is a short sequence:
	   Scapegoat_Questioning (September 1991), then Epilogue_Scapegoat (December). */
	setup.ENDINGS = {
		survivor: 'Epilogue_Survivor',
		witness: 'Epilogue_Witness',
		loyalist: 'Epilogue_Loyalist',
		scapegoat: 'Scapegoat_Questioning'
	};

	function removeFrom(list, id) {
		var i = list.indexOf(id);
		if (i !== -1) { list.splice(i, 1); }
	}
	function addTo(list, id) {
		if (list.indexOf(id) === -1) { list.push(id); }
	}

	/* The packet's state. Saves from before Phase 3 have no `original`/`copy` fields;
	   their state is derived from the older fields (held, copied, tray, kept). */
	setup.packet = function (v) {
		var d = (v.docs && v.docs.d4) || {};
		var original = d.original ||
			(d.held ? 'concealed' : (v.tray.indexOf('d4') !== -1 ? 'tray' : 'registry'));
		var copy = d.copy || (d.copied && v.kept.indexOf('d4') !== -1 ? 'concealed' : 'none');
		return { original: original, copy: copy };
	};

	/* Move the original or the copy, keeping the older fields and the desk panels
	   (in-tray, desk drawer) in step. */
	setup.movePacket = function (v, which, where) {
		var allowed = which === 'original' ? setup.PACKET_ORIGINAL : which === 'copy' ? setup.PACKET_COPY : null;
		if (!allowed) { throw new Error('movePacket: unknown part "' + which + '"'); }
		if (allowed.indexOf(where) === -1) { throw new Error('movePacket: unknown place "' + where + '"'); }
		var p = setup.packet(v);
		p[which] = where;
		if (!v.docs.d4) { setup.setDoc(v, 'd4', 'seen', false); }
		var d = v.docs.d4;
		d.original = p.original;
		d.copy = p.copy;
		d.held = p.original === 'concealed';
		if (p.copy !== 'none') { d.copied = true; }
		d.destroyed = p.original === 'destroyed';
		d.handed = p.original === 'disclosed' || p.copy === 'disclosed';
		if (p.original === 'tray') { addTo(v.tray, 'd4'); } else { removeFrom(v.tray, 'd4'); }
		if (p.original === 'concealed' || p.copy === 'concealed') { addTo(v.kept, 'd4'); } else { removeFrom(v.kept, 'd4'); }
	};

	/* What Volkov holds of Packet 7/С: 'original', 'copy' (a carbon copy while the
	   original is elsewhere), or 'none'. */
	setup.packetHeld = function (v) {
		var p = setup.packet(v);
		if (p.original === 'concealed') { return 'original'; }
		if (p.copy === 'concealed') { return 'copy'; }
		return 'none';
	};

	setup.hasEvidence = function (v) {
		return setup.packetHeld(v) !== 'none';
	};

	/* Why Volkov cannot act on the packet: null if he holds it, otherwise where it is. */
	function evidenceProblem(v) {
		if (setup.hasEvidence(v)) { return null; }
		var where = setup.packet(v).original;
		return where === 'surrendered' ? 'evidenceSurrendered' : 'evidenceInRegistry';
	}
	/* Markova is the only disclosure contact. Belova is the intermediary: Markova
	   rings Volkov only if Belova trusts him after her Act I call (A1_Call_Belova,
	   trust.belova >= 1). Wider relationship mechanics come in a later phase. */
	function contactProblem(v) {
		if (v.flags.markovaContact) { return null; }
		return v.flags.markovaRefused ? 'contactRefused' : 'noContact';
	}

	/* ---- Act I, evening: what to do with the packet overnight ---- */
	setup.decideFiling = function (v, choice) {
		if (choice === 'filed') {
			setup.addPull(v, 'loyalty', 1);
			setup.movePacket(v, 'original', 'registry');
		} else if (choice === 'kept') {
			setup.addPull(v, 'survival', 1);
			setup.movePacket(v, 'original', 'concealed');
		} else if (choice === 'copied') {
			setup.addPull(v, 'reform', 1);
			setup.addPull(v, 'survival', 1);
			setup.addExposure(v, 1);
			setup.movePacket(v, 'copy', 'concealed');
			setup.movePacket(v, 'original', 'registry');
		} else {
			throw new Error('decideFiling: unknown choice "' + choice + '"');
		}
		v.flags.a1Decision = choice;
	};

	/* ---- Act II, archive: which way Volkov turns (the route) ----
	   Returns null for each available option, or a reason key (setup.choiceNotes). */
	setup.routeOptions = function (v) {
		/* Only here, in Act II, can Belova put Volkov back in touch with Markova. */
		var press = setup.belovaCanReconnect(v) ? null : contactProblem(v);
		return { insurance: null, press: press, rudin: null };
	};

	setup.decideRoute = function (v, choice) {
		var blocked = setup.routeOptions(v)[choice];
		if (blocked === undefined) { throw new Error('decideRoute: unknown choice "' + choice + '"'); }
		if (blocked) { return false; }
		if (choice === 'insurance' || choice === 'press') {
			if (!setup.hasEvidence(v)) {
				/* He goes down to box twelve and takes the original back out: signed for,
				   unless Zaitsev trusts him enough to lend him the key. */
				setup.movePacket(v, 'original', 'concealed');
				if (!setup.zaitsevKey(v)) { setup.addExposure(v, 1); }
			}
		}
		if (choice === 'insurance') {
			setup.addPull(v, 'survival', 2);
			v.flags.insurance = true;
			v.flags.route = 'survivor';
		} else if (choice === 'press') {
			/* A short call; Markova cuts it off before anything is said on the line.
			   The risk comes in Act III, when the file leaves the building. */
			setup.addPull(v, 'reform', 2);
			if (!v.flags.markovaContact) {
				/* Belova puts them back in touch; Markova agrees for Irina's sake. */
				v.flags.markovaContact = true;
				v.flags.markovaViaBelova = true;
			} else {
				setup.adjustTrust(v, 'markova', 1);
			}
			v.flags.pressArranged = true;
			v.flags.route = 'witness';
		} else {
			/* Hand the packet to Rudin. Whether a carbon copy goes with it is Volkov's
			   answer to Rudin's question in A2_Rudin (setup.answerRudin). */
			setup.addPull(v, 'loyalty', 2);
			setup.adjustTrust(v, 'rudin', 1);
			setup.movePacket(v, 'original', 'surrendered');
			v.flags.route = 'loyalist';
		}
		return true;
	};

	/* ---- Act III, Rudin's order: the final decision ---- */
	setup.finalOptions = function (v) {
		var evidence = evidenceProblem(v);
		return {
			kept: evidence,
			disclosed: contactProblem(v) || evidence,
			comply: null
		};
	};

	/* kept | disclosed | comply are always considered (setup.finalOptions says which
	   are open); surrender (loyalty) and gate (survival) are opportunities opened by a
	   strong motivation (setup.alignmentOptions). */
	setup.decideFinal = function (v, choice) {
		var extra = { surrender: 'handToRudin', gate: 'serviceGate' }[choice];
		var blocked = extra ? (setup.alignmentOptions(v)[extra] ? null : 'notOpen') : setup.finalOptions(v)[choice];
		if (blocked === undefined) { throw new Error('decideFinal: unknown choice "' + choice + '"'); }
		if (blocked) { return false; }
		var p = setup.packet(v);
		/* Rudin empties box twelve into the shredder whatever Volkov does. */
		if (p.original === 'registry' || p.original === 'tray') { setup.movePacket(v, 'original', 'destroyed'); }
		if (choice === 'kept' || choice === 'gate') {
			/* Past the policeman at Entrance 5 with a briefcase, or out by the service gate. */
			if (choice === 'gate') { v.flags.serviceGate = true; } else { setup.addExposure(v, 1); }
			v.flags.finalDecision = 'kept';
		} else if (choice === 'disclosed') {
			/* A journalist who trusts him (>= 2) protects her source; otherwise his
			   name travels with the file. */
			if (v.trust.markova >= 2) { v.flags.markovaProtects = true; } else { setup.addExposure(v, 1); }
			if (p.original === 'concealed') { setup.movePacket(v, 'original', 'disclosed'); }
			if (p.copy === 'concealed') { setup.movePacket(v, 'copy', 'disclosed'); }
			v.flags.finalDecision = 'disclosed';
		} else if (choice === 'surrender') {
			setup.addPull(v, 'loyalty', 1);
			setup.adjustTrust(v, 'rudin', 1);
			if (p.original === 'concealed') { setup.movePacket(v, 'original', 'surrendered'); }
			if (p.copy === 'concealed') { setup.movePacket(v, 'copy', 'surrendered'); setup.addExposure(v, 1); }
			v.flags.handedPersonally = true;
			v.flags.finalDecision = 'surrendered';
		} else {
			setup.addPull(v, 'loyalty', 1);
			if (p.original === 'concealed') { v.flags.shreddedOriginal = true; setup.movePacket(v, 'original', 'destroyed'); }
			if (p.copy === 'concealed') { setup.movePacket(v, 'copy', 'destroyed'); }
			v.flags.finalDecision = p.original === 'surrendered' ? 'surrendered' : 'destroyed';
		}
		/* Rudin's regard decides what he does about Volkov's name (setup.rudinStance;
		   recomputed after surrender, which raises his trust). */
		var stance = setup.rudinStance(v);
		var defied = v.flags.finalDecision === 'kept' || v.flags.finalDecision === 'disclosed';
		if (!defied && stance === 'protects' && v.exposure > 0) {
			setup.addExposure(v, -1);
			v.flags.rudinProtected = true;
		} else if (defied && stance === 'names') {
			setup.addExposure(v, 1);
			v.flags.rudinNamedYou = true;
		}
		return true;
	};

	/* Is the final decision present and consistent with where the packet is? Returns
	   null for every state a player can reach by playing; a reason string for a
	   missing, unknown or corrupted decision (an edited or damaged save). */
	setup.endingProblem = function (v) {
		var d = v.flags.finalDecision;
		var p = setup.packet(v);
		if (!d) { return 'noDecision'; }
		if (d === 'kept') { return setup.hasEvidence(v) ? null : 'keptNothing'; }
		if (d === 'disclosed') {
			if (!v.flags.markovaContact) { return 'disclosedWithoutContact'; }
			return p.original === 'disclosed' || p.copy === 'disclosed' ? null : 'disclosedNothing';
		}
		if (d === 'destroyed') { return p.original === 'destroyed' && p.copy !== 'concealed' ? null : 'notDestroyed'; }
		if (d === 'surrendered') { return p.original === 'surrendered' || p.copy === 'surrendered' ? null : 'notSurrendered'; }
		return 'unknownDecision';
	};

	/* The ending for a valid final decision: exposure at or above the threshold
	   overrides it (Scapegoat); otherwise keeping the packet is the Survivor,
	   disclosing it the Witness, and shredding or surrendering it as the Party
	   directed the Loyalist. An invalid state has no ending: null. */
	setup.resolveEnding = function (v) {
		if (setup.endingProblem(v)) { return null; }
		if (v.exposure >= setup.EXPOSURE_THRESHOLD) { return 'scapegoat'; }
		return { kept: 'survivor', disclosed: 'witness', destroyed: 'loyalist', surrendered: 'loyalist' }[v.flags.finalDecision];
	};

	/* Invalid states go to a recovery page instead of an ending. */
	setup.ENDING_UNRESOLVED = 'Ending_Unresolved';
	setup.endingPassage = function (v) {
		var e = setup.resolveEnding(v);
		return e ? setup.ENDINGS[e] : setup.ENDING_UNRESOLVED;
	};

	/* The Loyalist circumstances are in loyalist.js. */

	/* Story flags: what each one records and what reads it. Kept as a registry so that
	   a test can catch misspelt flags. `ending` marks flags the ending system reads;
	   `future` marks flags kept for the Witness and Loyalist storylines. */
	setup.FLAGS = {
		pDeskInit: 'internal: Prologue tray filled once',
		pArchive: 'Prologue: how Volkov raised the slip with Zaitsev (tactful | pressed | dropped)',
		liedToRudin: 'Prologue: told Rudin he never saw the packet (A1_Briefing, A2_Rudin, A3_Order; Loyalist epilogue)',
		toldRudin: 'Prologue: admitted the routing slip to Rudin (A2_Rudin; Loyalist epilogue)',
		askedRudin: 'Prologue: asked Rudin what is in the packet (A1_Briefing, A2_Rudin)',
		a1Init: 'internal: Act I tray filled once',
		a1Brief: 'Act I: response to the briefing (eager | quiet | questioned)',
		zaitsevPulled: 'Act I: Zaitsev pulled the card from box twelve',
		promisedZaitsev: 'Act I: promised to keep Zaitsev out of it (Survivor epilogue; future)',
		toldBelova: 'Act I: told Belova about the 14 August draft (Markova\'s calls; Witness epilogue)',
		reportedBelova: 'Act I: reported Belova\'s call to Rudin (Loyalist circumstances)',
		markovaContact: 'Act I: agreed to meet Lena Markova, introduced by Belova (ending: Witness contact)',
		markovaRefused: 'Act I: told Markova she had the wrong number (explains the missing contact)',
		a1Decision: 'Act I: what was done with the packet overnight (filed | kept | copied)',
		route: 'Act II: route taken at the archive (survivor | witness | loyalist)',
		insurance: 'Act II: kept the packet as insurance (Survivor route)',
		pressArranged: 'Act II: arranged to give the packet to Markova (Witness route; Act III call and Witness epilogue)',
		a2Intercept: 'internal: intercept delivered once',
		aideContact: 'Act II: told Sergei he will bring something (Survivor epilogue)',
		aideRefused: 'Act II: hung up on Sergei (Scapegoat: not on the list of those who helped)',
		finalDecision: 'Act III: final decision (ending: kept | disclosed | destroyed | surrendered)',
		rudinSigned: 'Act I: Rudin signed Volkov\'s request for the restricted card (A2_Rudin; Scapegoat file)',
		signedForPacket: 'Act I: Volkov signed for the card under his own name (+1 exposure; Scapegoat file: the restricted register)',
		markovaViaBelova: 'Act II: Belova put Volkov back in touch with Markova (Witness circumstances)',
		askedWhoWrote: 'Act III: asked Rudin who wrote the list (reform opportunity; Witness circumstances)',
		handedPersonally: 'Act III: carried the packet to Rudin in person (loyalty opportunity; Loyalist circumstances)',
		serviceGate: 'Act III: left by the service gate with the packet (survival opportunity)',
		rudinProtected: 'Act III: Rudin kept Volkov\'s name off his list (Loyalist circumstances)',
		rudinNamedYou: 'Act III: Rudin wrote Volkov\'s name down (Scapegoat file: Rudin\'s notebook)',
		markovaProtects: 'Act III: Markova trusted Volkov enough to protect her source (Witness circumstances)',
		witnessMotive: 'Act II: what Volkov told Markova about why (reform | loyalty | survival | silent; Witness epilogue)',
		showedMarkova: 'Act II: opened the briefcase for Markova on the boulevard (+1 Markova, +1 exposure; Witness epilogue)',
		gaveRegister: 'Act III: told Markova where the registration entry is kept (+1 Markova, -1 Zaitsev; Witness epilogue)',
		rudinAnswer: 'Act II: answer to Rudin\'s "who else has seen it?" (nobody | copy | belova; Loyalist epilogue)',
		hidCopy: 'Act II: told Rudin there were no copies while keeping the carbon copy (Loyalist epilogue)',
		confessedBelova: 'Act II: told Rudin about telling Belova (+1 Rudin, -2 Belova; Act III and Loyalist epilogue)',
		rudinPledge: 'Act II: what Volkov said about Rudin\'s initials (party | man | question; Act III and Loyalist epilogue)',
		packetReturned: 'Act III: a trusting Rudin handed the surrendered packet back for Volkov to shred himself',
		savedIndex: 'Act III: helped Zaitsev carry the card index out instead of shredding it (+1 Zaitsev; Loyalist epilogue)',
		fedIndex: 'Act III: fed the card index to the shredder as ordered (-1 Zaitsev; Loyalist epilogue)',
		signedAct: 'Act III: signed Rudin\'s record of destruction as witness (+1 Rudin, +1 exposure; Loyalist epilogue)',
		shreddedOriginal: 'Act III: Volkov fed the original packet into the shredder with his own hands (Loyalist epilogue)',
		refusedAct: 'Act III: refused to sign Rudin\'s record of destruction (-1 Rudin; Loyalist epilogue)',
		scapegoatAnswer: 'Scapegoat ending: how Volkov answered the investigator (account | minimal | instructions | question; narrative only)'
	};
}());
