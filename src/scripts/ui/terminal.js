/* Registry terminal rendering: typed output, search, chips (browser only). */
(function () {
	'use strict';

	var reduced = function () {
		return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	};
	var queue = Promise.resolve();

	function typeLine(out, text, cls) {
		queue = queue.then(function () {
			return new Promise(function (resolve) {
				var line = $('<div class="term-line"></div>').addClass(cls || '').appendTo(out);
				if (setup.lineLang(text)) { line.attr('lang', setup.lineLang(text)); }
				out.scrollTop(out.prop('scrollHeight'));
				if (reduced()) { line.text(text); resolve(); return; }
				var i = 0;
				(function step() {
					i += 2;
					line.text(text.slice(0, i));
					if (i < text.length) { setTimeout(step, 14); } else { resolve(); }
				}());
			});
		});
		return queue;
	}

	function stripCommand(q) {
		return String(q).replace(/^\s*(поиск|search)\s+/i, '');
	}

	setup.terminal = {
		run: function (raw) {
			var out = $('#term-output');
			var query = stripCommand(raw).trim();
			if (!query) { return; }
			var v = State.variables;
			/* The training exercise has its own practice registry (src/scripts/logic/training.js). */
			var result = setup.isTraining && setup.isTraining(v) ? setup.trainingSearch(query) : setup.searchRegistry(query, v);
			if (setup.audio) { setup.audio.play('beep'); }
			/* The terminal's two error messages are Dictionary words: record them when shown. */
			var word = result.status === 'notfound' ? 'zapis-ne-naidena' : result.status === 'restricted' ? 'dostup-ogranichen' : null;
			if (word && v.glossary.indexOf(word) === -1) { v.glossary.push(word); }
			typeLine(out, '> ПОИСК ' + query.toUpperCase(), 'term-echo');
			result.lines.forEach(function (l) {
				typeLine(out, l, result.status === 'found' ? '' : 'term-warn');
			});
			var doc = null;
			if (result.status === 'found' && result.docId) {
				doc = setup.documents[result.docId];
				if (v.tray.indexOf(result.docId) === -1 && v.kept.indexOf(result.docId) === -1) {
					v.tray.push(result.docId);
					setup.refreshPanel('#tray');
				}
				queue = queue.then(function () {
					$('<button type="button" class="term-open"></button>')
						.text('ОТКРЫТЬ · open “' + doc.title + '”')
						.on('click', function () { Engine.play(doc.passage); })
						.appendTo($('<div class="term-line"></div>').appendTo(out));
					out.scrollTop(out.prop('scrollHeight'));
				});
			}
			/* Screen readers hear the finished result once, not each typed character. */
			queue = queue.then(function () {
				var sr = $('#term-sr').empty();
				result.lines.forEach(function (l) {
					var p = $('<p></p>').text(l).appendTo(sr);
					if (setup.lineLang(l)) { p.attr('lang', setup.lineLang(l)); }
				});
				if (doc) { $('<p></p>').text('Open button available: ' + doc.title + '.').appendTo(sr); }
				$(document).trigger(':registrysearch', [result, query]);
			});
		}
	};

	$(document).on(':passagedisplay', function (ev) {
		var tags = ev.passage.tags;
		if (tags.indexOf('terminal') === -1 && tags.indexOf('practice-terminal') === -1) { return; }
		queue = Promise.resolve();
		var input = $('#term-input');
		$('#term-form').on('submit', function (e) {
			e.preventDefault();
			setup.terminal.run(input.val());
			input.val('');
		});
		$('.term-chip').on('click', function () {
			input.val($(this).attr('data-key')).trigger('focus');
		});
		input.trigger('focus');
	});
}());
