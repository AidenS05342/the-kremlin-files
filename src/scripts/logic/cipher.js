/*
 * The coded line in the duty officer's log (Phase 15): an optional puzzle. Node-safe:
 * references only `setup`. The decoding slip is drawn by src/scripts/ui/decoder.js.
 *
 * The code is invented for this game. It is a simple book reference ("point/word") to a
 * document the player has held since the first day, the circular of 9 August; it is not
 * presented as a real Soviet practice.
 *
 * State: `$cipher` ({ hints, solved }), created only when the player first uses the
 * decoding slip. Nothing in the story reads it except the duty log (to show the reverse
 * of the sheet) and the Notebook. It cannot change alignment, trust, exposure, the packet,
 * any choice or any ending. Older saves simply have no `$cipher`: the puzzle is unsolved.
 */
(function () {
	'use strict';

	setup.CIPHER = {
		/* Point/word groups in the circular of 9 August (D1_Circular). Words are counted
		   as printed, after the point number; a word in brackets counts as a word. */
		groups: [[1, 7], [4, 10], [1, 12], [1, 18], [1, 19]],
		answer: ['incoming', 'telephone', 'registered', 'without', 'exception'],
		hints: [
			'The key is named in the entry: the circular of 9 August on summer registration. It has been in your in-tray since your first day. Open it and keep it beside this log.',
			'Each group is point/word. 4/10 means point 4, tenth word. Start counting after the point number, and count every word as printed, including a word in brackets such as “(August),”.',
			'The first two words are “incoming telephone”. The other three are all in point 1, near its end.',
			'The whole line reads: incoming telephone registered without exception.'
		]
	};

	/* Letters only, lower case, single spaces: "Incoming, TELEPHONE registered…" → words. */
	setup.cipherWords = function (text) {
		return String(text || '').toLowerCase().replace(/[^a-z\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
	};

	/* Check a reading of the line. Returns which word positions are right (1-based), so
	   the player can correct a miscounted group without guessing. */
	setup.cipherCheck = function (text) {
		var words = setup.cipherWords(text);
		var answer = setup.CIPHER.answer;
		var right = [];
		answer.forEach(function (w, i) { if (words[i] === w) { right.push(i + 1); } });
		return { ok: right.length === answer.length && words.length === answer.length, right: right, count: words.length, expected: answer.length };
	};

	/* One sentence of feedback for a wrong reading: never the answer itself. */
	setup.cipherFeedback = function (result) {
		if (result.ok) { return 'Decoded. The line reads: “' + setup.CIPHER.answer.join(' ') + '.”'; }
		if (result.count === 0) { return 'Type the five words you have decoded, in order.'; }
		var parts = [];
		if (result.count !== result.expected) {
			parts.push('The line has five groups, so it decodes to five words; you typed ' + result.count + '.');
		}
		if (result.right.length === 0) {
			parts.push('None of the words is in the right place yet. Check the key and how you are counting.');
		} else {
			var list = result.right.length === 1 ? 'Word ' + result.right[0] + ' is' : 'Words ' + result.right.slice(0, -1).join(', ') + ' and ' + result.right[result.right.length - 1] + ' are';
			parts.push(list + ' right. Recount the others.');
		}
		return parts.join(' ');
	};

	setup.cipherSolved = function (v) {
		return !!(v && v.cipher && v.cipher.solved);
	};

	/* The puzzle's state, created on first use (older saves and new games have none). */
	setup.cipherState = function (v) {
		if (!v.cipher) { v.cipher = { hints: 0, solved: false }; }
		return v.cipher;
	};
}());
