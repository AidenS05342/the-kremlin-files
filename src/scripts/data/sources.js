/*
 * Bibliography (Chicago notes-bibliography style). `verified: true` means the
 * author, title, publisher/venue and year were checked against library catalog,
 * publisher or archive records (19 November 2026; re-audited 8 December 2026, see
 * docs/source-audit.md, which also records which online sources could be opened and
 * what they were checked for). `verified: false` entries are marked visibly on the
 * Bibliography page.
 */
(function () {
	'use strict';
	setup.sources = {
		/* ---- Scholarly ---- */
		plokhy2014: {
			type: 'scholarly', verified: true,
			chicago: 'Plokhy, Serhii. <em>The Last Empire: The Final Days of the Soviet Union.</em> New York: Basic Books, 2014.'
		},
		kotkin2001: {
			type: 'scholarly', verified: true,
			chicago: 'Kotkin, Stephen. <em>Armageddon Averted: The Soviet Collapse, 1970–2000.</em> Oxford: Oxford University Press, 2001.'
		},
		brown1996: {
			type: 'scholarly', verified: true,
			chicago: 'Brown, Archie. <em>The Gorbachev Factor.</em> Oxford: Oxford University Press, 1996.'
		},
		dunlop1993: {
			type: 'scholarly', verified: true,
			chicago: 'Dunlop, John B. <em>The Rise of Russia and the Fall of the Soviet Empire.</em> Princeton, NJ: Princeton University Press, 1993.'
		},
		solnick1998: {
			type: 'scholarly', verified: true,
			chicago: 'Solnick, Steven L. <em>Stealing the State: Control and Collapse in Soviet Institutions.</em> Russian Research Center Studies 89. Cambridge, MA: Harvard University Press, 1998.'
		},
		beissinger2002: {
			type: 'scholarly', verified: true,
			chicago: 'Beissinger, Mark R. <em>Nationalist Mobilization and the Collapse of the Soviet State.</em> Cambridge Studies in Comparative Politics. Cambridge: Cambridge University Press, 2002.'
		},
		linzstepan1996: {
			type: 'scholarly', verified: true,
			chicago: 'Linz, Juan J., and Alfred Stepan. <em>Problems of Democratic Transition and Consolidation: Southern Europe, South America, and Post-Communist Europe.</em> Baltimore: Johns Hopkins University Press, 1996.'
		},
		kryshtanovskaya1996: {
			type: 'scholarly', verified: true,
			chicago: 'Kryshtanovskaya, Olga, and Stephen White. “From Soviet <em>Nomenklatura</em> to Russian Élite.” <em>Europe-Asia Studies</em> 48, no. 5 (1996): 711–33. (Subscription only; not publicly accessible, and not relied on for any claim in the game.)'
		},
		remnick1993: {
			type: 'scholarly', verified: true,
			chicago: 'Remnick, David. <em>Lenin’s Tomb: The Last Days of the Soviet Empire.</em> New York: Random House, 1993. (Journalistic account.)'
		},

		/* ---- Primary ---- */
		gkchpAppeal1991: {
			type: 'primary', verified: true,
			chicago: 'State Committee on the State of Emergency in the USSR (GKChP). “Appeal to the Soviet People” [Обращение к советскому народу] and accompanying statements, dated 18 August 1991. Broadcast by Soviet state media on 19 August 1991.'
		},
		yeltsinAppeal1991: {
			type: 'primary', verified: true,
			chicago: 'Yeltsin, Boris, Ivan Silayev, and Ruslan Khasbulatov. “To the Citizens of Russia” [К гражданам России]. Moscow, 19 August 1991. Reprinted in <em>Materialy Samizdata</em> 9 (1991).'
		},
		belovezha1991: {
			type: 'primary', verified: true,
			chicago: 'Agreement on the Establishment of the Commonwealth of Independent States [Belovezha Accords]. Viskuli, Belarus, 8 December 1991.'
		},
		gorbachevResignation1991: {
			type: 'primary', verified: true,
			chicago: 'Gorbachev, Mikhail. Televised address announcing his resignation as President of the USSR. Moscow, 25 December 1991.'
		},
		gkchpResolution2: {
			type: 'primary', verified: true,
			chicago: 'State Committee on the State of Emergency in the USSR (GKChP). Resolution No. 2, “On Limiting the List of Central, Moscow City and Regional Socio-Political Publications” [Об ограничении перечня выпускаемых центральных, московских городских и областных общественно-политических изданий], 19 August 1991. Discussed in Andrei Kolesnikov, “Dokumenty GKChP gotovilis’ v KGB – 2,” <em>Novaya gazeta</em>, 15 August 2011 (excerpts from the indictment in the GKChP case). https://novayagazeta.ru/articles/2011/08/15/45468-dokumenty-gkchp-gotovilis-v-kgb-2.'
		},
		moscowCurfew1991: {
			type: 'primary', verified: true,
			chicago: 'Military Commandant of Moscow. Order No. 2, “On Maintaining the State of Emergency in Moscow” [О поддержании режима чрезвычайного положения в г. Москве], August 1991, point 7 (curfew from 23:00 to 5:00 from 20 August). Reprinted in <em>Kommersant-Vlast’</em>, 25 August 1991. https://www.kommersant.ru/doc/597.'
		},
		decree79: {
			type: 'primary', verified: true,
			chicago: 'Decree of the President of the RSFSR No. 79, “On the Suspension of the Activity of the Communist Party of the RSFSR” [О приостановлении деятельности Коммунистической партии РСФСР], 23 August 1991. Text at Russian Wikisource: https://ru.wikisource.org/wiki/Указ_Президента_РСФСР_от_23.08.1991_№_79.'
		},
		decree169: {
			type: 'primary', verified: true,
			chicago: 'Decree of the President of the RSFSR No. 169, “On the Activity of the CPSU and the CP RSFSR” [О деятельности КПСС и КП РСФСР], 6 November 1991. <em>Vedomosti S’’ezda narodnykh deputatov i Verkhovnogo Soveta RSFSR</em>, 1991, no. 45, art. 1537.'
		},
		declaration142: {
			type: 'primary', verified: true,
			chicago: 'Council of the Republics of the Supreme Soviet of the USSR. Declaration No. 142-N “in connection with the creation of the Commonwealth of Independent States” [Декларация Совета Республик Верховного Совета СССР в связи с созданием Содружества Независимых Государств], 26 December 1991. <em>Vedomosti Verkhovnogo Soveta SSSR</em>, 1991, no. 52. Text at Russian Wikisource: https://ru.wikisource.org/wiki/Декларация_Совета_Республик_ВС_СССР_от_26.12.1991_№_142-Н.'
		},
		gorbachevStatement1991: {
			type: 'primary', verified: true,
			chicago: 'Gorbachev, Mikhail. Statement on resigning as General Secretary of the CPSU, 24 August 1991. <em>Krasnaia zvezda</em>, 27 August 1991. English translation in <em>Seventeen Moments in Soviet History</em>, “Gorbachev Resigns from the Communist Party.” https://soviethistory.msu.edu/1991/august-coup/august-coup-texts/gorbachev-resigns-from-the-communist-party/.'
		},
		kommersantFuneral1991: {
			type: 'primary', verified: true,
			chicago: '“Kak ikh khoronili” [How They Were Buried]. <em>Kommersant-Vlast’</em>, 25 August 1991. https://www.kommersant.ru/doc/590.'
		},
		sheninInterview: {
			type: 'primary', verified: true,
			chicago: '“Sledstvie/prigovory” [Investigation/Verdicts]. Report of statements by Oleg Shenin on the events of August 1991. <em>Kommersant</em>, 17 February 1994. https://www.kommersant.ru/doc/71453.'
		},
		forosAccount: {
			type: 'primary', verified: true,
			chicago: 'Chernyaev, Anatoly. “Three Days in Foros.” Diary excerpt, translated by Anna Melyakova, edited by Svetlana Savranskaya. <em>Foreign Policy</em>, 20 June 2011. https://foreignpolicy.com/2011/06/20/three-days-in-foros/.'
		},
		puchenkov2019: {
			type: 'scholarly', verified: true,
			chicago: 'Puchenkov, Aleksandr S. “The August Coup in 1991: A View from the Central Committee Building and Eyewitness Accounts.” <em>Modern History of Russia</em> (<em>Noveishaia istoriia Rossii</em>) 9, no. 2 (2019): 454–84. https://doi.org/10.21638/11701/spbu24.2019.210.'
		},
		kommersantParty1991: {
			type: 'primary', verified: true,
			chicago: '“Rossiia, pokhozhe, nikogda ne pridet k kommunizmu” [Russia, It Seems, Will Never Arrive at Communism]. <em>Kommersant-Vlast’</em>, 25 August 1991. https://www.kommersant.ru/doc/564.'
		},
		kommersantVictory1991: {
			type: 'primary', verified: true,
			chicago: '“My pobedili!” [We Have Won!]. Statement of the editors of the newspapers banned during the coup. <em>Kommersant-Vlast’</em>, 25 August 1991. https://www.kommersant.ru/doc/559.'
		},
		yaroshevsky2016: {
			type: 'reference', verified: true,
			chicago: 'Yaroshevsky, Vitaly. “Protiv tankov vyshla gazeta” [A Newspaper Came Out Against the Tanks]. <em>Novaya gazeta</em>, 19 August 2016. https://novayagazeta.ru/articles/2016/08/19/69599-protiv-tankov-vyshla-gazeta.'
		},
		medetsky2003: {
			type: 'reference', verified: true,
			chicago: 'Medetsky, Anatoly. “A Researcher Walks on a Razor’s Edge.” <em>The Moscow Times</em>, 13 October 2003. https://www.themoscowtimes.com/2003/10/13/a-researcher-walks-on-a-razors-edge-a235308.'
		},
		britannicaNomenklatura: {
			type: 'reference', verified: true,
			chicago: '“Nomenklatura.” <em>Encyclopaedia Britannica</em>. https://www.britannica.com/topic/nomenklatura. Accessed 8 December 2026.'
		},
		britannicaCoup: {
			type: 'reference', verified: true,
			chicago: '“1991 Soviet Coup Attempt.” <em>Encyclopaedia Britannica</em>. https://www.britannica.com/topic/1991-Soviet-coup-attempt. Accessed 8 December 2026.'
		},
		bigencGkchp: {
			type: 'reference', verified: true,
			chicago: '“Gosudarstvennyi komitet po chrezvychainomu polozheniiu” [State Committee on the State of Emergency]. <em>Bol’shaia rossiiskaia entsiklopediia</em> (electronic version). The publisher’s site no longer serves the article; archived copy of 13 December 2024: https://web.archive.org/web/20241213120510/https://bigenc.ru/c/gosudarstvennyi-komitet-po-chrezvychainomu-polozheniiu-5f32f7. Accessed 8 December 2026.'
		},
		encRusHist: {
			type: 'reference', verified: true,
			chicago: 'Millar, James R., ed. <em>Encyclopedia of Russian History</em>. New York: Macmillan Reference USA, 2004. Entries “Union Treaty” and “August 1991 Putsch,” via Encyclopedia.com: https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/union-treaty and https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/august-1991-putsch. Accessed 8 December 2026.'
		},
		npr2021: {
			type: 'reference', verified: true,
			chicago: '“In 1991, Soviet Citizens Saw Swans on the TV and Knew It Meant Turmoil.” NPR, 19 August 2021. https://www.npr.org/2021/08/19/1029437787/in-1991-soviet-citizens-saw-swans-on-the-tv-and-knew-it-meant-turmoil.'
		},
		nation2021: {
			type: 'reference', verified: true,
			chicago: '“30 Years Ago, the Tanks Rolled Into Moscow—but We Refused to Be Silent.” <em>The Nation</em>, August 2021. https://www.thenation.com/article/world/soviet-coup-attempt/.'
		},
		tassMemorial: {
			type: 'reference', verified: true,
			chicago: '“Gorbachev Sends Wreath to Memorial to Democracy Defenders in August 1991 ‘Putsch.’” TASS, 22 August [2016]. https://tass.com/society/895350.'
		},
		nsarchive: {
			type: 'primary', verified: true,
			chicago: 'Savranskaya, Svetlana, ed. “The August 1991 Coup in Moscow, 20 Years Later.” National Security Archive Electronic Briefing Book No. 357. Washington, DC: National Security Archive, George Washington University, 2011. https://nsarchive2.gwu.edu/NSAEBB/NSAEBB357/.'
		}
	};
}());
