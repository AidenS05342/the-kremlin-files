/* Character portraits in the conversation and telephone headers (browser only).
   Each .speaker block names its character (data-who); if a portrait exists, it is placed
   inside the existing round frame. The name is always in the text beside it, so the image
   is decorative there (alt=""). A missing image is removed and the old drawn silhouette
   shows instead; any failure is ignored so the story always continues. */
(function () {
	'use strict';
	$(document).on(':passagedisplay', function () {
		try {
			$('#passages .speaker[data-who]').each(function () {
				var p = setup.portraits[$(this).attr('data-who')];
				var frame = $(this).find('.speaker-portrait');
				if (!p || !frame.length || frame.find('img').length) { return; }
				$('<img class="portrait portrait--speaker" alt="" loading="lazy" decoding="async">').attr('src', p.src).appendTo(frame);
				frame.addClass('has-photo');
			});
		} catch (e) { /* no portraits: silhouettes remain */ }
	});
	/* Images that fail to load (any portrait, anywhere) are removed. Error events do not
	   bubble, so listen in the capture phase. */
	document.addEventListener('error', function (ev) {
		var img = ev.target;
		if (img && img.tagName === 'IMG' && img.classList.contains('portrait')) {
			var frame = img.parentNode;
			if (frame && frame.classList) { frame.classList.remove('has-photo'); frame.classList.add('photo-missing'); }
			img.remove();
		}
	}, true);
}());
