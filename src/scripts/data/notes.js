/*
 * Historical notes (ИСТОРИЧЕСКАЯ СПРАВКА).
 *
 * Verification pass of 19 November 2026, re-audited 8 December 2026 (docs/source-audit.md):
 * every claim below was checked against the sources listed. `locators` gives a document identifier, section or entry
 * where one could be confirmed. NO PAGE NUMBERS in the books have been
 * confirmed; the books remain listed as general scholarly support only.
 *
 * status:
 *   verified        each claim confirmed by at least one listed source
 *   partial         some claims confirmed; `remaining` says what is not
 *   reconstruction  explains an in-game invention, not a documented object
 */
(function () {
	'use strict';
	setup.notes = {
		'union-treaty': {
			title: 'The New Union Treaty', date: 'August 1991',
			body: 'Gorbachev negotiated a new treaty to hold the USSR together as a looser federation of sovereign republics, transferring substantial powers to them. Several republics, including the three Baltic states, Armenia and Georgia, would not sign it. The signing was scheduled for 20 August 1991. Hardliners in the leadership saw the treaty as the end of the centralized Soviet state; the coup was launched the day before it could be signed.',
			sources: ['encRusHist', 'nsarchive', 'plokhy2014'],
			locators: { encRusHist: 'entry “Union Treaty”: the republics that would not sign; signing set for 20 August; the coup’s organizers wanted to forestall it', nsarchive: 'introduction: the coup pre-empted the scheduled 20 August signing' },
			status: 'verified'
		},
		'gorbachev-foros': {
			title: 'Gorbachev at Foros', date: '18–22 August 1991',
			body: 'On 18 August a group of officials from Moscow arrived at Gorbachev’s holiday dacha at Foros, in Crimea, and demanded that he either declare a state of emergency or resign in favour of Vice President Yanayev. By the account of Gorbachev and his aides, he refused; one of the visitors, General Valentin Varennikov, later disputed this. That evening every telephone line at the dacha, including the secure line, was cut, according to the diary of Gorbachev’s adviser Anatoly Chernyaev, who was there. Gorbachev was kept isolated at Foros until the coup collapsed, and flew back to Moscow in the early hours of 22 August.',
			sources: ['britannicaCoup', 'forosAccount', 'plokhy2014'],
			locators: { britannicaCoup: 'the 18 August visit and its demands', forosAccount: 'Chernyaev’s diary: the visit (Baklanov, Boldin, Shenin, Varennikov) and the cut telephone lines, 18 August' },
			status: 'partial',
			remaining: 'Varennikov’s later dispute of Gorbachev’s account is reported in reference works; his own published statements were not checked. The cut lines are confirmed by one eyewitness diary (a primary source), not by a scholarly study.'
		},
		'gkchp-announcement': {
			title: 'The State Committee on the State of Emergency (ГКЧП)', date: '19 August 1991',
			body: 'On the morning of 19 August, Soviet radio and television announced that Vice President Gennady Yanayev had assumed the president’s duties because Gorbachev was unable to perform them for health reasons, and that a State Committee on the State of Emergency had been formed. Its eight members included KGB chairman Vladimir Kryuchkov, Defence Minister Dmitry Yazov, Interior Minister Boris Pugo, and Prime Minister Valentin Pavlov. A state of emergency was declared in parts of the country for six months, and troops and tanks moved into Moscow that morning.',
			sources: ['gkchpAppeal1991', 'bigencGkchp', 'britannicaCoup', 'npr2021'],
			locators: { bigencGkchp: 'announcement by radio and television on the morning of 19 August; “health” justification in the preamble of the GKChP statement', britannicaCoup: 'eight-member committee and its members', npr2021: 'tanks and troops entering Moscow on the morning of 19 August' },
			status: 'verified'
		},
		'swan-lake': {
			title: '<em>Swan Lake</em> on television', date: '19 August 1991',
			body: 'On the morning of the coup, Soviet state television replaced its normal programming with Tchaikovsky’s ballet <em>Swan Lake</em>, shown repeatedly between official announcements. Viewers who remembered the ballet being broadcast after the death of Leonid Brezhnev in 1982 understood it as a sign of political crisis, and it became an enduring symbol of the coup.',
			sources: ['npr2021', 'remnick1993'],
			locators: { npr2021: 'looped broadcast on 19 August; precedent of Brezhnev’s death in 1982' },
			status: 'verified'
		},
		'yeltsin-tank': {
			title: 'Yeltsin on the tank', date: '19 August 1991',
			body: 'Boris Yeltsin, elected President of the Russian republic (RSFSR) two months earlier, climbed onto a tank outside the Russian parliament building, the “White House,” at about midday and read the appeal “To the Citizens of Russia.” It called the committee’s actions a coup and called for a general strike.',
			sources: ['yeltsinAppeal1991', 'britannicaCoup'],
			locators: { yeltsinAppeal1991: 'text of the appeal (signed Yeltsin, Silayev, Khasbulatov)' },
			status: 'verified'
		},
		'press-suspended': {
			title: 'Newspapers suspended', date: '19 August 1991',
			body: 'On 19 August the emergency committee’s Resolution No. 2 restricted which central and Moscow newspapers could appear; eleven democratic Moscow papers, among them the reformist weekly <em>Moscow News</em>, were stopped. Their journalists responded with a jointly produced paper, <em>Obshchaya gazeta</em> (“Common Newspaper”), registered by the Russian press ministry on 20 August, printed in Leningrad and handed out in Moscow.',
			sources: ['gkchpResolution2', 'kommersantVictory1991', 'yaroshevsky2016', 'nation2021', 'dunlop1993'],
			locators: { gkchpResolution2: 'Resolution No. 2 of 19 August 1991 (title and adoption), from the indictment', kommersantVictory1991: 'the eleven banned papers; registration on 20 August', yaroshevsky2016: 'eleven papers banned; journalists of <em>Moscow News</em> and <em>Kommersant</em> prepare the paper; printed by <em>Chas pik</em> in Leningrad', nation2021: '<em>Obshchaya gazeta</em> as a joint publication of the banned papers' },
			status: 'partial',
			remaining: 'The full text of Resolution No. 2, with its list of permitted papers, was not seen; an earlier version of this note gave a number of permitted papers that could not be confirmed and has been removed. Accounts differ on the first appearance of <em>Obshchaya gazeta</em>: one later account says the first day of the coup, while contemporary reporting gives registration on 20 August and distribution from the night of 20–21 August.'
		},
		'secretariat-telegram': {
			title: 'The Party apparatus and the coup', date: '19 August 1991',
			body: 'On the morning of 19 August a telegram in the name of the Central Committee Secretariat was sent to the Party leaders of the republics, territories and regions, as Central Committee Secretary Oleg Shenin later acknowledged. Contemporary reports also describe the Secretariat sending republican leaders documents in support of the emergency committee. A recent study of the Central Committee building during the coup finds that most of the Secretariat had not known of the plot in advance but did nothing to oppose it. The draft telegram in this game is fictional; it is modeled on this episode.',
			sources: ['sheninInterview', 'puchenkov2019', 'dunlop1993'],
			locators: { sheninInterview: 'Shenin’s statements (reported 1994) on the telegram sent in the Secretariat’s name on the morning of 19 August', puchenkov2019: 'article summary in the St Petersburg University repository: Secretariat largely unaware of the plot but passive during it' },
			status: 'partial',
			remaining: 'The exact wording of the 19 August telegram, and how directly it instructed support for the committee, has not been confirmed; check the documents published from the 1992 Constitutional Court case on the CPSU.'
		},
		'white-house-defense': {
			title: 'Defending the White House', date: '19–21 August 1991',
			body: 'Tens of thousands of people gathered around the Russian parliament building, building barricades from trolleybuses, trees, building materials and whatever else was at hand. A curfew was declared in Moscow from 23:00 to 05:00, beginning on 20 August.',
			sources: ['encRusHist', 'moscowCurfew1991', 'plokhy2014'],
			locators: { encRusHist: 'entry “August 1991 Putsch”: crowds and barricades', moscowCurfew1991: 'curfew order, 23:00–05:00 from 20 August' },
			status: 'verified'
		},
		'three-deaths': {
			title: 'Three deaths on the Garden Ring', date: 'Night of 20–21 August 1991',
			body: 'In the early hours of 21 August, three young men, Dmitry Komar, Vladimir Usov and Ilya Krichevsky, were killed in a confrontation with armoured vehicles in the underpass where the Garden Ring crosses Novy Arbat, near the White House. They were posthumously made Heroes of the Soviet Union by decree of the Soviet president and were buried at Vagankovo Cemetery on 24 August.',
			sources: ['kommersantFuneral1991', 'tassMemorial', 'plokhy2014'],
			locators: { kommersantFuneral1991: 'funeral at Vagankovo on 24 August; posthumous Hero title', tassMemorial: 'memorial at the junction of Novy Arbat and the Garden Ring' },
			status: 'verified'
		},
		'coup-collapse': {
			title: 'The coup collapses', date: '21–22 August 1991',
			body: 'On 21 August the troops began to be withdrawn from Moscow and the committee fell apart; several of its members flew to Crimea to see Gorbachev. Gorbachev returned to Moscow in the early hours of 22 August, and several committee members were arrested.',
			sources: ['britannicaCoup', 'nsarchive', 'brown1996'],
			locators: { nsarchive: 'documents of 19–21 August 1991, including the Russian Supreme Soviet session of 21 August' },
			status: 'verified'
		},
		'cpsu-suspended': {
			title: 'The Communist Party suspended', date: '23 August 1991',
			body: 'On 23 August Yeltsin signed Decree No. 79 suspending the activity of the Communist Party of the RSFSR, the Russian branch of the Soviet Communist Party, pending an investigation of its role in the coup. On 6 November 1991, Decree No. 169 ended the activity of the CPSU and the Communist Party of the RSFSR on Russian territory.',
			sources: ['decree79', 'decree169'],
			locators: { decree79: 'Decree No. 79 of 23 August 1991', decree169: 'Decree No. 169 of 6 November 1991; <em>Vedomosti</em> 1991, no. 45, art. 1537' },
			status: 'verified'
		},
		'old-square-sealed': {
			title: 'Old Square closed', date: '21–23 August 1991',
			body: 'As the coup collapsed, the new authorities moved against the Party’s buildings. On 21 August Moscow’s city government under Mayor Gavriil Popov took over the property of the Moscow city Party committee and sealed its building. Crowds then blockaded the entrances of the Central Committee complex on Staraya Ploshchad (Old Square); police told the staff to take their personal belongings and go home. After Yeltsin suspended the Russian Communist Party on 23 August, Russian deputies began a search of the Central Committee building.',
			sources: ['kommersantParty1991', 'decree79', 'puchenkov2019'],
			locators: { kommersantParty1991: 'the Moscow city committee building sealed on 21 August; the blockade of the Central Committee; staff sent home by the police; the search by Russian deputies', decree79: 'Decree No. 79 of 23 August 1991' },
			status: 'partial',
			remaining: 'The contemporary report dates the blockade “22 August” but places it on the day of Yeltsin’s decree, 23 August; the exact date and authority for formally sealing the Central Committee complex itself, and any destruction of documents there, were not confirmed in a citable source. Those details appear in the game only as fiction.'
		},
		'gorbachev-resignation': {
			title: 'The end of the USSR', date: 'August–December 1991',
			body: 'On 24 August Gorbachev resigned as General Secretary and called on the Central Committee to dissolve itself, saying the Secretariat and Politburo had not spoken out against the coup. On 8 December the leaders of Russia, Ukraine and Belarus declared that the USSR had ceased to exist and founded the Commonwealth of Independent States. On 25 December Gorbachev resigned as Soviet president in a televised address, and shortly afterwards the Soviet flag over the Kremlin was lowered. The formal end came the next day: on 26 December the Council of the Republics of the USSR Supreme Soviet declared that, with the creation of the Commonwealth of Independent States, the USSR had ceased to exist as a state and a subject of international law.',
			sources: ['gorbachevStatement1991', 'belovezha1991', 'gorbachevResignation1991', 'declaration142', 'brown1996'],
			locators: { gorbachevStatement1991: 'statement of 24 August 1991 (<em>Krasnaia zvezda</em>, 27 August 1991)', belovezha1991: 'agreement signed at Viskuli, 8 December 1991', declaration142: 'Declaration No. 142-N of 26 December 1991, text' },
			status: 'verified'
		},
		'nomenklatura': {
			title: 'From nomenklatura to new elite', date: '1990s–2000s',
			body: 'In the Soviet Union, appointments to leading posts were made from the nomenklatura, the Communist Party’s list of politically reliable people. After the Soviet collapse, the sociologist Olga Kryshtanovskaya, who studied the Russian elite at the Institute of Sociology of the Russian Academy of Sciences, found that about a third of those in Russia’s elite in 2003 had already belonged to the elite before the collapse. Continuity of this kind is what political scientists mean by regime change without elite turnover.',
			sources: ['britannicaNomenklatura', 'medetsky2003', 'solnick1998'],
			locators: { britannicaNomenklatura: 'appointments made by use of the nomenklatura, “a list of politically reliable people”', medetsky2003: 'Kryshtanovskaya’s finding that a third of the 2003 elite (3,000 people) had been in the elite before the Soviet collapse' },
			status: 'partial',
			remaining: 'The figure comes from a newspaper report of Kryshtanovskaya’s research, not from her published studies, which are not publicly accessible; her joint work with Stephen White (1996) is listed in the bibliography but was not read. The last sentence is an interpretation, not a finding of the sources.'
		},
		'office-computers': {
			title: 'The registry terminal', date: 'Late 1980s',
			reconstruction: true,
			status: 'reconstruction',
			body: 'The registry terminal in this game is a reconstruction, not a documented object. Soviet IBM PC-compatible computers such as the ЕС-1841 (ES-1841) were manufactured in Minsk from 1987, but whether this particular department used one for its registry is not established. Paper card indexes (картотеки) remained the authoritative record in Soviet offices.',
			remaining: 'The ES-1841 production details come from computing-history sources, not a scholarly publication; the use of computers in the Central Committee apparatus has not been researched.'
		}
	};
}());
