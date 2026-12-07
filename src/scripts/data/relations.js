/* How each character regards Volkov, as the Notebook describes it (never as numbers).
   Keys from setup.regard: warm (trust >= 2), friendly (1), neutral (0), cool (-1),
   hostile (<= -2). */
(function () {
	'use strict';
	setup.relationTexts = {
		rudin: {
			warm: 'Rudin calls you “one of ours” now, and means it.',
			friendly: 'Rudin calls you a conscientious man.',
			neutral: 'Rudin nods to you in the corridor, as he nods to everyone.',
			cool: 'Rudin has started finishing your sentences for you, and not kindly.',
			hostile: 'Rudin no longer looks at you when you speak.'
		},
		belova: {
			warm: 'Irina tells you things she tells no one else in the building.',
			friendly: 'Irina talks to you as if you might be on the same side.',
			neutral: 'Irina is polite with you, and careful.',
			cool: 'Irina chooses her words when you are in the room.',
			hostile: 'Irina has stopped speaking to you.'
		},
		zaitsev: {
			warm: 'Zaitsev has started keeping a second glass for you.',
			friendly: 'Zaitsev answers your questions, which he does not do for everyone.',
			neutral: 'To Zaitsev you are one more referent with a request.',
			cool: 'Zaitsev hears your requests and finds them difficult.',
			hostile: 'Zaitsev looks through you, as if you had already left.'
		},
		markova: {
			warm: 'Lena Markova believes you. You are not sure you deserve it.',
			friendly: 'Lena Markova is waiting for your call.',
			neutral: 'Lena Markova will listen, and check everything you tell her.',
			viaBelova: 'Lena Markova agreed to hear you out, for Irina’s sake.',
			refused: 'You told a journalist she had the wrong number.'
		}
	};
}());
