/* The decoding slip under the duty officer's log (Phase 15; browser only). Rules and text:
   src/scripts/logic/cipher.js. <<decoder>> draws a form: the player types the decoded line,
   gets feedback by word position, and can take up to four hints, one at a time. */
(function () {
	'use strict';

	Macro.add('decoder', {
		handler: function () {
			var v = State.variables;
			var solved = setup.cipherSolved(v);
			var shown = v.cipher ? v.cipher.hints : 0;
			var box = $('<div class="decoder"></div>');
			$('<p class="decoder-head"></p>').text('Decoding slip · your reading of the 00:30 entry').appendTo(box);

			var form = $('<form class="decoder-form" autocomplete="off"></form>').appendTo(box);
			var id = 'decoder-input';
			$('<label></label>').attr('for', id).text('Decoded line (five words, in English):').appendTo(form);
			var input = $('<input type="text" spellcheck="false">').attr({ id: id, 'aria-describedby': 'decoder-help' }).appendTo(form);
			$('<button type="submit" class="decoder-check">Check</button>').appendTo(form);
			$('<p id="decoder-help" class="decoder-help"></p>')
				.text('Capitals, commas and extra spaces do not matter. Try as often as you like.').appendTo(box);
			var feedback = $('<div class="decoder-feedback" role="status" aria-live="polite"></div>').appendTo(box);

			var hints = $('<ol class="decoder-hints"></ol>').appendTo(box);
			var hintBtn = $('<button type="button" class="decoder-hint"></button>').appendTo(box);
			function drawHints(n) {
				hints.empty();
				setup.CIPHER.hints.slice(0, n).forEach(function (h) { $('<li></li>').text(h).appendTo(hints); });
				var left = setup.CIPHER.hints.length - n;
				hintBtn.text(left > 0 ? 'Hint ' + (n + 1) + ' of ' + setup.CIPHER.hints.length : 'No more hints').prop('disabled', left <= 0);
			}
			drawHints(shown);
			hintBtn.on('click', function () {
				var st = setup.cipherState(State.variables);
				if (st.hints < setup.CIPHER.hints.length) { st.hints += 1; }
				drawHints(st.hints);
				hints.children().last().attr('tabindex', '-1').trigger('focus');
			});

			function markSolved() {
				form.find('input, button').prop('disabled', true);
				input.val(setup.CIPHER.answer.join(' '));
				hintBtn.remove();
				box.addClass('decoder--solved');
				/* The way to the reward exists only once the line is decoded (no story
				   passage links to it, so the path simulation never reaches it). */
				if (!box.find('.decoder-reward').length) {
					$('<p class="decoder-reward"></p>').append(
						$('<button type="button" class="decoder-turn">Turn the sheet over →</button>')
							.on('click', function () { Engine.play('D8_Reverse'); })
					).appendTo(box);
				}
			}
			if (solved) {
				markSolved();
				feedback.text('✓ ' + setup.cipherFeedback({ ok: true }));
			}

			form.on('submit', function (ev) {
				ev.preventDefault();
				var result = setup.cipherCheck(input.val());
				feedback.removeClass('decoder-feedback--ok decoder-feedback--try')
					.addClass(result.ok ? 'decoder-feedback--ok' : 'decoder-feedback--try')
					.text((result.ok ? '✓ ' : '✗ Not yet. ') + setup.cipherFeedback(result));
				if (result.ok) {
					setup.cipherState(State.variables).solved = true;
					markSolved();
					if (setup.toast) { setup.toast('Расшифровано · Decoded'); }
					box.find('.decoder-turn').trigger('focus');
				}
			});
			box.appendTo(this.output);
		}
	});
}());
