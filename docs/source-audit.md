# Source audit (Phase 17, 8 December 2026)

This audit records what was checked for each source in `src/scripts/data/sources.js`, how it was checked, and what remains. It was carried out by the AI assistant (Claude) in Claude Code for the project owner.

Online sources were opened by direct HTTP request from the development machine. A few sites refuse scripted requests (HTTP 401 or 403, or a timeout). That is not proof that the page is missing, but it also means **the page was not read in this audit**. Those sources are marked "not opened" below, and their November 2026 catalogue check stands.

Books were not re-read. No page numbers have been confirmed in any book, and the books remain cited as general scholarly support only. No quotation in the game is attributed to a source that was not read.

## Strict link audit: the hyperlinks as players click them (8 December 2026, after a failed human check)

**Root cause of the 404s.** The earlier audits opened clean URLs copied from the source data, not the links rendered in the game. SugarCube automatically turns bare URLs into links and included each Chicago citation's closing full stop in the address. So 20 of the 21 bibliography links pointed to addresses such as `https://www.kommersant.ru/doc/590.`, which several sites answer with "not found". The historical-note dialogs showed their citations as plain text, with no links. That was a flaw in the audit method, not only in the links.

**Fix.** Citations are now turned into HTML with explicit anchors (`setup.citationHTML`), with trailing punctuation left outside the link. They are inserted without SugarCube's text processing: the Bibliography uses a `<<citation>>` macro, and the historical-note dialogs use the same function, so their sources are now links too. A test checks that no link ends in punctuation and that none is nested.

**Method.** Every link was **clicked in the built Bibliography page**. For each one the audit:
- followed it into a new tab and through all redirects;
- recorded the status of the final document, the final URL and the rendered title;
- checked for "not found" pages and paywall or login text;
- searched the rendered text for the specific passage that supports the game's claim.

A source counted as verified only if that passage is visible on the publicly accessible page.

| Source | Final URL (after redirects) | Status | Rendered title | Access | Supporting excerpt (rendered page) | Action |
|---|---|---|---|---|---|---|
| Puchenkov 2019 (DOI) | dspace.spbu.ru/items/557da48e-… | 200 | The August Coup in 1991: a View From the Central Committee Building… | Public (repository record with abstract) | "…Secretariat of the CPSU Central Committee was not aware of the preparat[ion]…" | Link fixed |
| Kommersant-Vlast', "Kak ikh khoronili" | kommersant.ru/doc/590 | 200 | Как их хоронили - Коммерсантъ | Public | «24 августа на Ваганьковском кладбище похоронили Героев Советского Союза Комаря, Кричевского и Усова» | Link fixed (was 590.) |
| Kommersant-Vlast', "My pobedili!" | kommersant.ru/doc/559 | 200 | Мы победили! - Коммерсантъ | Public | «Одиннадцать мятежных газет…»; «20 августа… была зарегистрирована "Общая газета"» | Link fixed |
| Kommersant-Vlast', "Rossiia, pokhozhe…" | kommersant.ru/doc/564 | 200 | Россия, похоже, никогда не придет к коммунизму | Public | «…опечатал здание МГК…»; «…блокировали все подъезды ЦК КПСС…»; «…российские депутаты начали обыск» | Link fixed |
| Kommersant 1994 (Shenin) | kommersant.ru/doc/71453 | 200 | Следствие/приговоры - Коммерсантъ | Public | «телеграмма, разосланная утром 19 августа от имени Секретариата ЦК КПСС…» | Link fixed |
| Chernyaev, "Three Days in Foros" | foreignpolicy.com/2011/06/20/three-days-in-foros/ | 200 | Three Days in Foros – Foreign Policy | Public (full text visible; "Institutional Access" is only a menu item) | "The phone lines were disconnected completely." | Link fixed |
| Declaration No. 142-N | ru.wikisource.org/…142-Н | 200 | Декларация Совета Республик ВС СССР от 26.12.1991 № 142-Н — Викитека | Public | «…Союз ССР как государство и субъект международного права прекращает свое существование» | Link fixed |
| Decree No. 79 | ru.wikisource.org/…№_79 | 200 | Указ Президента РСФСР от 23.08.1991 № 79 — Викитека | Public | «…приостановить деятельность органов и организаций Коммунистической партии РСФСР» | Link fixed |
| Seventeen Moments in Soviet History | soviethistory.msu.edu/…gorbachev-resigns… | 200 | Gorbachev Resigns from the Communist Party | Public | "…he called on the Central Committee to dissolve itself…" | Link fixed |
| Moscow Commandant's Order No. 2 | kommersant.ru/doc/597 | 200 | Приказ Коменданта г. Москвы N 2 | Public | «7. С 20 августа с. г. в пределах г. Москвы с 23.00 до 5.00 ввести комендантский час» | Link fixed |
| National Security Archive EBB 357 | nsarchive2.gwu.edu/NSAEBB/NSAEBB357/ | 200 | The Diary of Anatoly Chernyaev, 1991 (stale tag; body is "The August 1991 Coup in Moscow, 20 Years Later") | Public | "The coup pre-empted the scheduled August 20 signing of the new Union Treaty…"; "the Russian Supreme Soviet's debate… on August 21" | Link fixed |
| Kolesnikov, Novaya gazeta 2011 | novayagazeta.ru/…45468-… | 200 | Документы ГКЧП готовились в КГБ - 2 | Public | «…было приято постановление ГКЧП №2 «Об ограничении перечня…»» | Link fixed |
| Britannica, 1991 coup | britannica.com/topic/1991-Soviet-coup-attempt | 200 | 1991 Soviet coup attempt \| Britannica | Public | "Yanayev headed an eight-member Emergency Committee"; "dacha in the Crimean resort of Foros"; "At 12:50 PM… Yeltsin climbed atop a tank" | Link fixed |
| The Nation, 2021 | thenation.com/article/world/soviet-coup-attempt/ | 200 | 30 Years Ago, the Tanks Rolled Into Moscow… | Public (article text visible) | "Obshchaya Gazeta (Joint Gazette) appeared on the first day of the coup—a joint publication…" | Link fixed |
| TASS | tass.com/society/895350 | 200 | Gorbachev sends wreath to memorial… | Public | "…installed at the junction of New Arbat Avenue and Garden Ring" | Link fixed |
| Bolshaya rossiiskaya entsiklopediya (archived) | web.archive.org/web/20241213120510/… | 200 | Государственный комитет по чрезвычайному положению… | Public (Internet Archive) | «О создании ГКЧП было официально объявлено утром 19 августа по радио и телевидению»; «…по состоянию здоровья…» | Link fixed |
| NPR 2021 | npr.org/2021/08/19/1029437787/… | 200 | In 1991, Soviet Citizens Saw Swans On The TV… | Public | "looping videos of Tchaikovsky's Swan Lake"; "…following the death of… Brezhnev" | Link fixed |
| Encyclopedia of Russian History, "Union Treaty" | encyclopedia.com/…/union-treaty | 200 | Union Treaty \| Encyclopedia.com | Public | "whose organizers wanted to forestall the signing"; "the three Baltic republics, Armenia, and Georgia…" | Link fixed |
| Encyclopedia of Russian History, "August 1991 Putsch" | encyclopedia.com/…/august-1991-putsch | 200 | August 1991 Putsch \| Encyclopedia.com | Public | "barricades out of trees, trolley cars, building materials" | Link fixed |
| Yaroshevsky, Novaya gazeta 2016 | novayagazeta.ru/…69599-… | 200 | Против танков вышла газета… | Public | «…ГКЧП запретил выход 11 демократических московских изданий»; «…регистрирует «Общую газету»» | Link fixed |
| **Kryshtanovskaya and White 1996** (DOI) | tandfonline.com/doi/abs/10.1080/09668139608412377 | 200 | From Soviet Nomenklatura to Russian Élite | **Not public**: only the title is visible; no abstract; article behind a subscription | none | **Link removed**; cited as background only, marked not publicly accessible. Note rewritten. |
| *New:* Medetsky, The Moscow Times 2003 | themoscowtimes.com/2003/10/13/a-researcher-walks-on-a-razors-edge-a235308 | 200 | A Researcher Walks on a Razor's Edge — The Moscow Times | Public | "…a third of those currently in the elite -- 3,000 -- were also among the elite before the Soviet collapse" | Added to the nomenklatura note |
| *New:* Britannica, "Nomenklatura" | britannica.com/topic/nomenklatura | 200 | Nomenklatura \| politics \| Britannica | Public | "…appointments by use of the nomenklatura, a list of politically reliable people" | Added to the nomenklatura note |

**Claim revised:** the nomenklatura note now rests only on the readable sources. The earlier sentence describing Kryshtanovskaya and White's joint argument was removed, because no publicly accessible text of that article could be read. The note stays "partly verified" and says so.

**Sources without links** (books and printed primary documents: Plokhy, Kotkin, Brown, Dunlop, Solnick, Beissinger, Linz and Stepan, Remnick; the GKChP appeal, Yeltsin's appeal, the Belovezha Accords, Gorbachev's resignation address, Decree No. 169) are cited bibliographically. They have no hyperlink to check, and they were not re-read.



During manual acceptance testing, the tester found source links that were genuinely invalid, not merely blocked. Every URL in the game (19 in the bibliography and notes, plus two Encyclopedia.com entries whose URLs were missing) was therefore opened again, this time in a real browser (Chromium through Playwright), recording the HTTP status, the final address after redirects, the page title and whether the page was a "not found" page. Where a page loaded, its text was read against the claim it is cited for.

| Source | Finding | Classification | Action |
|---|---|---|---|
| `bigencGkchp` (Bolshaya rossiiskaya entsiklopediya, GKChP article) | HTTP 401, then a redirect to the main page of a different site (`bre.ruwiki.ru`). The publisher's other article URL behaves the same way. | **Deleted page / broken redirect** (the publisher no longer serves the article) | Replaced with the Internet Archive copy of 13 December 2024, which was opened and read. It confirms the announcement by radio and television on the morning of 19 August and the "health" justification in the GKChP statement's preamble. It does **not** state that the coup's motive was to prevent the Union Treaty's signing, and says nothing about the CPSU's suspension, so it was removed from those two notes. |
| `britannicaCoup` | HTTP 200 after a permanent redirect to `/topic/1991-Soviet-coup-attempt` | **Redirect** (old URL still works, but is not canonical) | URL updated. Text read: the 18 August visit (4:50 p.m.) and its demands, Gorbachev's refusal, the "ill health" announcement, the eight-member committee, Yeltsin on the tank (12:50 p.m.), the collapse and the arrests. All support the notes. |
| `nsarchive` (Briefing Book No. 357) | HTTP 200, but the browser title reads "The Diary of Anatoly Chernyaev, 1991" | **Valid** (stale HTML title tag) | The page body is "The August 1991 Coup in Moscow, 20 Years Later", No. 357, by Svetlana Savranskaya, 19 August 2011, as cited. It also states that the coup "pre-empted the scheduled August 20 signing of the new Union Treaty", so it now supports the Union Treaty note in place of the encyclopedia. |
| `tassMemorial` | HTTP 200 in a browser (earlier scripted request timed out) | **Automated access block**, not broken | Text read: the memorial "at the junction of New Arbat Avenue and Garden Ring" confirms the locator. The page shows "August 22" and "on Monday" but no year; cited as 22 August [2016] (inferred: 22 August fell on a Monday in 2016). |
| `npr2021` | HTTP 200 in a browser (earlier 403) | **Automated access block** | Text read: *Swan Lake* on a loop on 19 August, the Brezhnev precedent, tanks and troops entering Moscow. Supports the notes. |
| `kryshtanovskaya1996` (DOI) | Resolves to Taylor & Francis in a browser (earlier 403) | **Automated access block** | Landing page title matches the citation; the article text is paywalled and was not read. |
| `encRusHist` | No URL in the citation | **Incomplete citation** | Both Encyclopedia.com entries found, opened and read, and URLs added. "August 1991 Putsch" confirms barricades of trees, trolley cars and building materials. "Union Treaty" confirms signing set for 20 August and the organizers' aim to forestall it, and names **the three Baltic republics, Armenia and Georgia** as unwilling to sign (Moldova only boycotted the March referendum). |
| Note **union-treaty** | Listed "Georgia and Moldova" as refusing | **Claim not supported** | Corrected to "the three Baltic states, Armenia and Georgia, would not sign it". |
| All other URLs (Foreign Policy, Novaya gazeta ×2, Kommersant ×5, Wikisource ×2, Seventeen Moments, The Nation, the Puchenkov DOI) | HTTP 200, correct pages | **Valid** | No change (already read in the earlier audit). The Nation shows a log-in overlay, but the article is present. |

**Unresolved after the re-audit:** no cited URL is now broken. The Kryshtanovskaya and White article text (paywalled) and the books were not read; the claims listed under "Still unverified" below remain open.

## Summary

| Result | Sources |
|---|---|
| Opened, and supports the claim it is cited for | Chernyaev diary (Foros); Kommersant-Vlast, 25 August 1991 (curfew order, funeral, sealing of Party buildings, *Obshchaya gazeta*); Kommersant 1994 (Shenin); Novaya gazeta 2011 (Resolution No. 2) and 2016 (*Obshchaya gazeta*); Decree No. 79 (Wikisource); Seventeen Moments in Soviet History (Gorbachev's resignation from the Party); The Nation (*Obshchaya gazeta*); National Security Archive briefing book |
| Metadata confirmed through the DOI registry (Crossref), full text not read | Puchenkov 2019; Kryshtanovskaya and White 1996 |
| Not opened by script in the first pass; opened in a real browser in the re-audit (above) | Britannica (read); NPR (read); TASS (read); Bolshaya rossiiskaya entsiklopediya (deleted; archived copy read); Taylor & Francis (landing page only; article paywalled) |
| Added in the re-audit, opened and read | *Encyclopedia of Russian History* entries on Encyclopedia.com (URLs added) |
| Books, not re-read in this audit | Plokhy; Kotkin; Brown; Dunlop; Solnick; Beissinger; Linz and Stepan; Remnick |

## Corrections made

| Source or note | Problem found | Correction |
|---|---|---|
| `forosAccount` | The citation had no author. The text is an excerpt from **Anatoly Chernyaev's** diary, translated by Anna Melyakova and edited by Svetlana Savranskaya. | Author, translator and editor added. |
| `puchenkov2019` | Marked unverified; volume, issue and DOI missing. | Crossref: *Modern History of Russia* 9, no. 2 (2019): 454–84, DOI 10.21638/11701/spbu24.2019.210. Citation completed and marked verified (bibliographic details only). |
| `kryshtanovskaya1996` | Title spelling. | Crossref gives "Élite"; corrected. |
| `sheninInterview` | Described as an interview. It is a **Kommersant court report of 17 February 1994** relaying Shenin's statements. | Citation rewritten. It confirms the telegram sent in the Secretariat's name on the morning of 19 August. |
| `moscowCurfew1991` | Vague description. | Now cited as the Military Commandant of Moscow's **Order No. 2**, point 7 (curfew 23:00–5:00 from 20 August), reprinted in *Kommersant-Vlast'*, 25 August 1991. The text was read. |
| `kommersantFuneral1991` | Undated. | *Kommersant-Vlast'*, 25 August 1991. Confirms burial at Vagankovo on 24 August and the posthumous Hero titles. |
| `gkchpResolution2` | Secondary article unattributed. | Andrei Kolesnikov, *Novaya gazeta*, 15 August 2011 (excerpts from the indictment). Confirms adoption and title, not the list. |
| Note **gorbachev-foros** | The cut communications were unconfirmed. | Chernyaev's diary (primary, eyewitness) confirms that every line at the dacha, including the secure line, was cut on 18 August. Varennikov's later dispute is still unchecked; the note stays "partly verified". |
| Note **press-suspended** | "Nine permitted newspapers" could not be confirmed. | The number was removed. Now: Resolution No. 2 restricted the press, **eleven** democratic Moscow papers were stopped, and *Obshchaya gazeta* was registered on 20 August (contemporary Kommersant; Novaya gazeta 2016). The disagreement over its first appearance is stated. |
| Note **old-square-sealed** | It relied on Puchenkov, whose full text was not read, and claimed that archives were sealed. | Rewritten from the contemporary Kommersant report: the Moscow city committee building was sealed on 21 August; crowds blockaded the Central Committee; police sent the staff home; deputies searched the building after Decree No. 79. The unconfirmed claims (formal sealing of the complex and its archives, document destruction) were removed. The report's own date discrepancy (22 or 23 August) is stated. Title changed to "Old Square closed". |
| Note **secretariat-telegram** | Locators. | Clarified that the Puchenkov finding comes from the article's summary, not its full text. |
| Narrative, `A3_Order` (23 August, 14:00) | "Today Yeltsin signed a decree…": the contemporary report places the signing in the evening. | Now: "he will sign the decree before the day is out". |
| About page | "banned most newspapers"; "Party buildings were sealed". | "stopped eleven democratic Moscow newspapers from appearing" (the sources establish eleven, not all independent papers); "the Party's buildings in Moscow were closed". |

New sources added (all opened and read):
- `declaration142`: Declaration No. 142-N of the Council of the Republics of the USSR Supreme Soviet, 26 December 1991 (text at Russian Wikisource; source given there: *Vedomosti Verkhovnogo Soveta SSSR*, 1991, no. 52). It is used to distinguish Gorbachev's resignation (25 December) from the formal dissolution of the USSR (26 December);
- `kommersantParty1991`: "Rossiia, pokhozhe, nikogda ne pridet k kommunizmu", *Kommersant-Vlast'*, 25 August 1991;
- `kommersantVictory1991`: "My pobedili!", the same issue;
- `yaroshevsky2016`: Vitaly Yaroshevsky, *Novaya gazeta*, 19 August 2016.

## Still unverified (stated in the game)

- **gorbachev-foros:** Varennikov's own statements disputing Gorbachev's account.
- **press-suspended:** the full text and list of Resolution No. 2; the exact date of *Obshchaya gazeta*'s first appearance.
- **secretariat-telegram:** the full wording of the 19 August telegram (suggested source: the 1992 Constitutional Court case documents).
- **old-square-sealed:** the formal act sealing the Central Committee complex and its archives; any document destruction there (fiction in the game).
- **nomenklatura:** the specific figures in Kryshtanovskaya and White; the article's argument is confirmed by later scholarship, but the article itself was not read.
- **office-computers** (a reconstruction): ES-1841 production details from computing-history sources; the use of computers in the Central Committee apparatus is not researched.
- **Page numbers:** none confirmed in any book.

## Fiction and reconstruction

These are fictional, and the game says so where they appear:
- Volkov, Rudin, Belova, Zaitsev, Markova and Sergei;
- every document in the tray, including Packet 7/С and its appendices;
- the duty officer's log, its coded entry and the note on its reverse;
- the training exercise;
- the four personal outcomes.

These are reconstructions, also labelled: the registry terminal, the portraits (illustrations of fictional people) and the sounds (synthesized).

Real people appear only through documented public actions: the GKChP announcement, Yeltsin's appeal, Gorbachev's isolation, return and resignation, and the decrees.
