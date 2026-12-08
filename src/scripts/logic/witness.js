/*
 * The Witness storyline: the choices Volkov makes with Lena Markova, and the
 * circumstances the Witness epilogue reads. Node-safe: references only `setup`.
 * Mechanics reference: docs/mechanics.md §7.
 *
 * Everything here uses the existing variables (trust, pulls, exposure, flags).
 * Nothing here decides the ending: disclosure is still the final decision at
 * Rudin's order (setup.decideFinal), and exposure can still make it the Scapegoat.
 *
 *   Act II meeting (A2_Meeting)        setup.tellMarkovaWhy: reform | loyalty | survival | silent
 *   Act II meeting (A2_Meeting_Paper)  setup.showMarkova, or keep the briefcase shut
 *   Act III call (A3_Call_Markova)     setup.giveRegister, then setup.decideFinal(v, 'disclosed')
 */
(function () {
	'use strict';

	setup.WITNESS_MOTIVES = ['reform', 'loyalty', 'survival', 'silent'];

	/* Why Volkov says he is doing this. Each answer strengthens the motivation it
	   names (silence strengthens none). Markova takes none of them on trust. */
	setup.tellMarkovaWhy = function (v, motive) {
		if (setup.WITNESS_MOTIVES.indexOf(motive) === -1) {
			throw new Error('tellMarkovaWhy: unknown motive "' + motive + '"');
		}
		v.flags.witnessMotive = motive;
		if (motive !== 'silent') { setup.addPull(v, motive, 1); }
	};

	/* Volkov opens his briefcase on a public bench: Markova sees the paper is real
	   (+1 trust), and anyone watching sees a referent show a journalist a file (+1). */
	setup.showMarkova = function (v) {
		v.flags.showedMarkova = true;
		setup.adjustTrust(v, 'markova', 1);
		setup.addExposure(v, 1);
	};

	/* Volkov tells Markova where the registration entry is kept, so that the file
	   does not rest on his word alone: she needs his name less (+1 trust); the
	   register is Zaitsev's, and Zaitsev will be the one questioned (-1). */
	setup.giveRegister = function (v) {
		v.flags.gaveRegister = true;
		setup.adjustTrust(v, 'markova', 1);
		setup.adjustTrust(v, 'zaitsev', -1);
	};

	/* Witness epilogue: how the disclosure played out. */
	setup.witnessCircumstances = function (v) {
		var p = setup.packet(v);
		var out = [p.original === 'disclosed' ? 'originalGiven' : 'copyGiven'];
		if (v.flags.markovaViaBelova) { out.push('viaBelova'); }
		out.push(v.trust.markova >= 2 ? 'markovaTrusts' : v.trust.markova <= 0 ? 'markovaWary' : 'markovaWilling');
		if (v.flags.pressArranged) { out.push('arrangedEarly'); }
		if (v.flags.askedWhoWrote) { out.push('askedWhoWrote'); }
		if (v.flags.toldBelova) { out.push('belovaCorroborates'); }
		if (v.flags.markovaProtects) { out.push('sourceProtected'); }
		if (v.flags.showedMarkova) { out.push('showedEarly'); }
		if (v.flags.gaveRegister) {
			out.push('registerGiven');
			if (v.flags.promisedZaitsev) { out.push('promiseBroken'); }
		}
		out.push('motive-' + (v.flags.witnessMotive || 'unasked'));
		if (v.flags.aideContact) { out.push('sergeiWaiting'); }
		return out;
	};
}());
