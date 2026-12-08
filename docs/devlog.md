# Development Log

## 2026-11-18
- Brainstormed concept, history, mechanics, and visual direction; design document approved (`docs/superpowers/specs/`).
- Implementation plan approved (`docs/superpowers/plans/`).
- Project scaffold: Twee source in `src/`, Tweego build script, automated story-graph tests.

## 2026-11-18 (continued)
- Game rules, registry search, content data (glossary, notes, sources), custom macros, desk interface, terminal.
- Prologue playable: routing slip, archive, canteen, Rudin's call. Verified two full branch runs in the browser.

## 2026-11-18 (evening) — prototype complete
- Act I playable with three branches (terminal path, archivist path, the journalist's call gated by trust).
- Survivor route through 20–23 August and the December epilogue; the Witness, Loyalist and Scapegoat endings appear as marked "in development" cards.
- About This Project (five political science concepts tied to game moments and endings), Bibliography (14 sources, flagged for verification), Credits.
- Fixed: Back links on academic pages (SugarCube 2.30 expression syntax) with a regression test; documents overflowing on phone screens.
- Verified: 28 automated tests pass; full playthrough Title → Survivor with no errors; Scapegoat reached by high exposure; save/Continue; 390 px phone layout; reduced motion; text contrast ≥ 6:1.
- Survivor route ≈ 3,400 words, about 15–20 minutes of play.

## 2026-12-07 — final development, Phase 1: corrections and stabilization
- New branch `final-development`; `main` stays the published version.
- Carbon-copy route made consistent: Act II, Act III and the Survivor epilogue now distinguish the original Packet 7/С from a carbon copy (`setup.packetHeld`).
- Russian: new glossary entries for ГКЧП and «пакет семь-эс»; «Спасибо» glossed; Russian text marked `lang="ru"` (macro output, documents, bulletins, panels, terminal).
- Registry: corrected record count for 14.08.91; the Union Treaty clue is now in the Prologue circular, so the existing Union Treaty record can be found; the in-tray updates as soon as the terminal issues a file.
- Saves: confirmed in the browser that clues marked and files retrieved inside a passage were lost by an immediate save; fixed with `Config.saves.onSave`.
- Accessibility: skip link, focus moves to the story text on each new passage (instead of a live region), terminal results announced once per search.
- 42 automated tests pass (31 earlier + 11 new); three Act I branches played through to the Survivor and Scapegoat endings in the browser; desktop and phone layouts checked.

## 2026-12-07 — final development, Phase 2: player onboarding
- Classroom feedback (professor and classmates): ease of entry was the main area to improve.
- New game now opens a one-page briefing styled as Volkov's personnel file: who he is, what his department does, the political situation in August 1991, what the player is asked to do and that choices have consequences. No plot is revealed.
- *How to play* ("desk instructions") explains the in-tray, desk drawer, registry terminal, telephone, notebook, dictionary, historical notes, marking key phrases, decisions and saving. It opens as a dialog from the title screen, the briefing and the desk bar, so reading it never changes the game state or the saves.
- Escape now closes any dialog (instructions, historical notes, saves); SugarCube 2.30 had no keyboard dismissal.
- The desk bar's screen-reader label changed from "Desk drawer" to "Desk tools", so it is no longer confused with the drawer of kept files.
- 48 automated tests pass (6 new); browser checks of every new link, keyboard use, state and save integrity, and desktop (1280 px) and phone (390 px) layouts.

## 2026-12-07 — final development, Phase 3: ending logic and branching infrastructure
- One ending system for every route (`src/scripts/logic/endings.js`): the Act I filing decision, the Act II route (insurance, press, Rudin) and the Act III final decision each go through one function, and every ending is reached through `A3_Exit`, where exposure is checked first. No story passage links straight to an ending any more.
- Packet 7/С's state is tracked explicitly: where the original is (tray, registry, concealed, surrendered, destroyed, disclosed) and where Volkov's carbon copy is. Saves made before this phase are read correctly.
- Choices now depend on what Volkov holds and whom he knows. The press needs Markova (whom Volkov meets only through Belova); keeping the file needs the file; a choice that is not open is shown struck through with a reason in the story's own terms.
- The Act II press and Rudin choices no longer end the game: each leads to a short, clearly marked placeholder scene and rejoins the story for the night of 20–21 August and the final decision.
- The terminal no longer re-issues Packet 7/С after the Act I decision.
- Exposure threshold kept at 5. Simulation showed that phoning Markova in Act II and disclosing in Act III both raising exposure made the Witness route end mostly in the Scapegoat, so only the disclosure counts.
- After review: the Survivor no longer needs Sergei (the design asks only that Volkov holds the documents; the epilogue now has a line for keeping them without him); the Loyalist is reached only by shredding or surrendering the packet, and a save with no valid decision goes to a recovery page instead of an ending; the Scapegoat card no longer shows exposure numbers.
- 86 automated tests pass (38 new), including a path simulation over every combination of story choices; full Survivor playthrough and the new routes checked in the browser.

## 2026-12-07 — final development, Phase 4: alignment and relationships
- Audit of every alignment, trust and exposure change and every flag (now in `docs/mechanics.md`). Alignment was written in 17 places and read only by one Notebook line; Markova's trust was never read.
- Fixed a soft lock found by the audit: a player who had not marked both clues and whom Zaitsev did not trust could not reach Packet 7/С. Act I now offers four ways in, the last always available at a cost (signing for the card under his own name, +1 exposure).
- Alignment (`src/scripts/logic/alignment.js`): a leaning (clear, torn or undecided) colours the Notebook, Act I evening, Zaitsev's advice, the Loyalist card and the Survivor epilogue; a strong motivation opens one Act III opportunity each (carry the packet to Rudin; ask who wrote the list; leave by the service gate). Alignment never chooses the ending.
- Relationships: Rudin can sign for the card, protect the obedient or name the defiant; Belova shares what she knows and can reconnect Volkov with Markova; Zaitsev's key makes retrieving the packet traceless; Markova protects a source she trusts. The Notebook describes each person in words.
- The simulator now treats alignment as game state, runs three player models (thorough; no clues and no terminal), and detects states from which no ending can be reached, not only dead ends.
- 109 automated tests pass (23 new); high- and low-trust scenes, the new opportunities and a full Survivor playthrough checked in the browser.

## 2026-12-07 — final development, Phase 5: the Witness storyline
- The Witness is now a complete route. Act II: Volkov calls Lena Markova from a pay phone (or through Irina Belova, if he once turned Markova away), meets her on Chistoprudny Boulevard, tells her why he is doing it (or does not), and decides whether to open his briefcase in public. Act III: the call to Markova before the building is sealed, in which he can give her the register entry to check, or hang up and decide again. Epilogue: 25 December 1991.
- The disclosure still happens only at Rudin's order, through the same ending resolution; the press route does not force the Witness, and the Witness can still be reached from the insurance route or end as the Scapegoat.
- New logic in `src/scripts/logic/witness.js`; three new flags (`witnessMotive`, `showedMarkova`, `gaveRegister`); two new dictionary words (*podlinnik*, *istochnik*); no new historical notes.
- The epilogue varies with the original or carbon copy, Markova's trust and protection, Belova's corroboration or introduction, Zaitsev (and a broken promise), Rudin's questioning and regard, Sergei, the boulevard, and the motive Volkov gave.
- 133 automated tests pass (24 new). The path simulation now explores about 903,000 states (thorough player) and 580,000 (no clues, no terminal); none is stuck. Witness and Survivor playthroughs checked in the browser on desktop and phone.

## 2026-12-07 — final development, Phase 6: the Loyalist storyline
- The Loyalist is now a complete route. Act II: Volkov brings Packet 7/С to Rudin, who explains why he wants it, what he thinks the week means and what holds the building together, and asks who else has seen it (Volkov can hide a carbon copy, hand it over, or tell him about Irina Belova). Then Rudin's own initials in the margin: Volkov can side with the Party's procedure, with Rudin himself, or ask who gave him the list.
- Act III: on Friday a Rudin who trusts Volkov hands the packet back for him to shred himself, which reopens every ending. Every compliance now passes through the shredding room (Zaitsev may ask for help saving the card index; Belova reacts to how Volkov treated her) and Rudin's record of destruction, which Volkov can sign as witness or refuse.
- Epilogue (25 December 1991) with variations for surrender, personal delivery, the returned packet, shredding by his own hand or with box twelve; the carbon copy; Rudin's protection, regard and the pledge; the record; Belova; Zaitsev and the card index; and the leaning.
- Changed rule: giving the file to Rudin no longer surrenders a carbon copy automatically; the copy is Volkov's answer to Rudin. Ending requirements are unchanged.
- Small corrections outside the route: the Survivor and Witness texts no longer say the original went through the shredder when it was in Rudin's safe, and the desk drawer labels "original and carbon copy" correctly.
- Path simulation: about 2.26 million states (thorough player) and 1.49 million (no clues, no terminal), none stuck. The simulator's bookkeeping was made compact (integer state ids, interned labels, flat edge lists) with no reduction in coverage: peak memory for the thorough run fell from about 3.6 GB to about 2.7 GB. The full test suite now takes about 100 seconds.
- 156 automated tests pass (23 new). Loyalist playthroughs in the browser at high and low trust, on desktop and phone width; Survivor and Witness regression playthroughs.

## 2026-12-07 — final development, Phase 7: the Scapegoat ending; all four endings complete
- The Scapegoat is now a complete ending. After the policeman's list at Entrance 5 (or the note at the service gate), the ending opens on 16 September 1991 in a borrowed office, where an investigator lays out Volkov's file: only the records his own decisions created (the restricted register, Rudin's request or notebook, the record of destruction, the memorandum about Belova, the report from the boulevard, a newspaper cutting). "None of this is a crime… but laid out together it makes a shape." Volkov answers in one of four ways. The December epilogue follows: questioned, not charged, not told he will not be.
- Route-specific: keeping the original or a copy (and Sergei's call), disclosure that exposes the source without reaching the men who wrote the list, signatures and obedience on the Loyalist path, and a file that cannot decide what kind of man he is when his motives were mixed. Rudin protects himself, tries to help, or says as little as he can; Zaitsev's register can speak for Volkov; Belova's statement both helps and harms; Markova can only testify to what she was given.
- Ending resolution unchanged: exposure at the threshold still decides the Scapegoat at A3_Exit. The new sequence is inside the ending.
- Project status updated throughout the game (title screen, About, Credits, How to play, the ending cards) and in the README: all four endings complete.
- Performance: `scripts/test.sh` runs the tests one file at a time, so the two exhaustive simulations no longer run concurrently. The explored state space did not grow (2,255,451 and 1,485,423 states). Every distinct Scapegoat variation reached (13,738 and 11,972) is played through all four answers to the epilogue.
- Recorded for final interface polishing: the desk header still reads "ЦК КПСС · Общий отдел" (CPSU Central Committee · General Department) in the September and December passages, after the Party's suspension and the sealing of the building; it should reflect that Volkov is no longer at that desk.
- 173 automated tests pass (17 new). Scapegoat playthroughs in the browser from the Survivor, Witness and Loyalist routes (desktop and phone), and Survivor, Witness and Loyalist regression playthroughs.

## 2026-12-07 — final development, Phases 8–9: documents and Russian
- Document audit: the five existing documents are short and purposeful, but nothing explained what Packet 7/С contained, why it was restricted, why Volkov could see it, or why an original differs from a carbon copy (classroom feedback asked what "the Kremlin files" are).
- Explanations added where players already look: a paragraph in the briefing on what "the Kremlin files" are and why Volkov sees them; an inventory and "Why this packet matters" on Packet 7/С; two optional questions to Zaitsev ("What is box twelve?", "Why does everyone want box twelve this week?").
- Four optional documents in the in-tray: the access list for box twelve, Rudin's instruction for the emergency period (carbon paper counted, copies forbidden, no city-line calls), the duty officer's log (which records only the calls that happened in the player's game), and a 22 August memorandum on keeping every document, which Rudin's 23 August order contradicts.
- Russian: 13 new terms (57 in all), stress marks shown in tooltips and the Dictionary for 49 entries, "Слушаю"/"Алло" on the telephone, two previously unused terms worked into dialogue, and the terminal's error messages now added to the Dictionary when shown. Uncertain items are listed in the glossary for later verification.
- No mechanics changed. The simulation grew by about 1.7% (two optional conversations); ending counts are unchanged.
- Estimated pacing: required reading grows by about 150 words (the packet inventory and explanation, the briefing paragraph); the optional documents and questions add roughly 900 words, about 3–4 minutes if all are read. Not measured with players.
- Recorded as final polishing tasks: verify the Russian items listed in `src/scripts/data/glossary.js` (transliteration system, three glosses, the spoken form of 7/С) and the three dictionary words never shown (да, нет, до свидания); consider an "unread" indicator for new in-tray documents; measure actual first-playthrough time with players (the figures above are estimates).
- 186 automated tests pass (13 new). Browser checks of every new document, tooltip and Dictionary entry, desktop and phone; regression playthroughs of all four endings.

## 2026-12-07 — final development, Phases 10, 11 and 13: sound and pronunciation
- Optional sound, all synthesized in the browser with the Web Audio API (no audio files, nothing to license; reconstructions, not recordings): office ambience (room tone, a wall clock, a 50 Hz hum), the telephone bell (only while a call is pending), the receiver, paper, a typewriter (the carbon copy), the desk drawer, the shredder and the terminal beep. Every sound repeats something already shown in text.
- Settings through SugarCube's Setting API ("Sound" on the desk bar, "Sound settings" on the title screen): master, ambience, effects and pronunciation, each with a volume. Stored in the browser, never in the story state; ambience is off until chosen; nothing plays before the first click or key press.
- Pronunciation: ▶ buttons in the Dictionary using the device's Russian speech-synthesis voice, shown only when one exists; never another language; clearly labelled as synthesized. Abbreviations and the reconstructed spoken form of 7/С are not pronounced.
- A bug found in the first browser test: two script files named `audio.js` (rules and playback) overwrote each other in the build, because Tweego names script passages by file name, and the resulting error stopped the game. The rules file was renamed, every audio hook is now guarded so sound can never stop the story, and a test rejects duplicate script names.
- Documentation: `docs/audio.md`, Credits ("Sound"), How to Play ("Sound").
- Outstanding final verification tasks: actual listening tests of every sound on desktop speakers and a phone (volumes, nothing distracting); real-device testing of Russian speech synthesis on several browsers and operating systems; pronunciation accuracy checked by a Russian speaker.
- No story or mechanics changes; the path simulation is unchanged. 195 automated tests pass (9 new). Browser checks verify playback events and interface state, not audible sound.

## 2026-12-07 — final development, Phase 12: character portraits
- Portraits for Volkov, Rudin, Belova, Zaitsev and Markova: original stylized vector illustrations in the manner of a sepia personnel-file photograph, generated by `scripts/make-portraits.mjs` (no image model, no photographs, no third-party art). They follow only what the story establishes (ages, Markova's raincoat). Sergei, only ever a voice on the telephone, has a "no photograph on file" card instead of an invented face.
- Placement: Volkov's staff photograph in the personnel file; small portraits beside each person in the Notebook; the existing round frame in conversation and telephone headers. No portraits in story text.
- Six SVG files, 16,680 bytes in all, in `assets/portraits/` (relative paths, GitHub Pages compatible). Missing images are removed and the old silhouettes and text remain.
- No story state or mechanics changed; the path simulation is unchanged. Tests check files, paths, alt text, placement, the Notebook pairing, reproducibility of the generator, and that portraits write no story variable.
- Limitation, recorded: these are simple flat illustrations, not photographic portraits; photographic-style artwork would need to be commissioned or generated with a tool not available here (`docs/images.md`).
- Optional final polishing task: replace the illustrations with photographic-style generated portraits (clearly licensed and labelled as reconstructions), at the same paths.
- 201 automated tests pass (6 new).
- The duplicate-script-name test caught a second clash (two files named `portraits.js`) before it reached the browser; the interface file is `portrait-frames.js`.

## 2026-12-08 — final development, Phase 14: interactive tutorial (training exercise)
- An optional training exercise, presented as a personnel orientation on practice files and clearly marked as not part of the story: six short lessons on the real desk (the desk; documents and classification stamps; the registry terminal; the telephone; consequences; support tools), with a welcome page and a completion page. Estimated at about four minutes (≈990 words; not yet measured with players).
- Entry points: on the title screen, recommended to first-time players (highlighted above *New game*) and a plain link for everyone else; a choice in the new-game briefing for first-time players; and a "Replay the training exercise" button at the end of *How to play*, which works mid-game. Never forced; skipping takes one click; finishing or declining is remembered in the browser.
- Interaction: progress indicator, objective, checklist, immediate feedback in words, optional hints, skip-lesson and leave-training controls. The practice terminal accepts Latin letters and forgives separators; every wrong search gets specific feedback, and the hint opens by itself after two. Different replies and decisions show different consequences, always in words and without numbers.
- **State isolation.** The tutorial runs on a separate training state. The player's game is kept aside as a save-equivalent copy, in memory and in session storage, and restored unchanged with SugarCube's own unmarshal + `Engine.show()`, as *Continue* does. `Config.saves.isAllowed` refuses every save (autosave, slots, files) while training, and while the game is being put back, so the autosave is never rewritten. A random-walk check confirmed that re-showing a story passage leaves its state unchanged.
- Bugs found in the browser and fixed:
  - opening the Notebook during lesson 2 returned to lesson 1, so the arrival bookkeeping moved into one tested function (`setup.trainingArrive`);
  - on a phone, the question about the registry record sat above the terminal, so it now sits under the record it asks about;
  - an explanatory line in the practice call had too little contrast on the dark background;
  - a desk pointer stayed visible after the terminal was opened.
- Small, guarded changes to existing files:
  - a training branch in the desk panels and the Notebook;
  - the terminal chooses the practice registry during training and reports each search;
  - *How to play* gains a "Training exercise" section and the button;
  - the story test lists count `tutorial` passages as interface passages, and the audio test allows the training desk bar's Sound link;
  - the simulation treats the tutorial as a no-op, as it already did for the instructions dialog.
- No story, mechanics or ending changes; the glossary is unchanged (57 entries).
- Simulation unchanged: 2,293,925 states (thorough) and 1,510,025 (inattentive), none stuck, identical ending counts. In the browser, one full path to each of the four endings was played, with the training replayed and left halfway through each; the story continued unchanged.
- Outstanding, not yet done: human playtesting of the tutorial; a measured completion time (about four minutes is an estimate); Safari and Firefox compatibility (verified in Chromium only); real-device accessibility (a physical phone and real screen readers). See `docs/tutorial.md` §9.
- 219 automated tests pass with `scripts/test.sh` (18 new, `tests/tutorial.test.mjs`); they run the real tutorial code against a model of SugarCube's State, Engine and Save. Deliberately disabling the save guard or the restore step makes them fail. Browser verification at 1280 px and 390 px: see `docs/tutorial.md` §8.

## 2026-12-08 — final development, Phases 15 and 16: coded entry and Archive of outcomes
- **Phase 15, the coded entry.** One new night entry in the duty officer's log (D8, delivered on every route) is written in an invented point/word reference to the circular of 9 August, which every player has held since the first desk scene. A decoding slip under the log:
  - accepts the five decoded words, ignoring capitals and punctuation;
  - says which word positions are right, never the answer;
  - allows unlimited attempts, with no timer;
  - offers four progressive hints, the last giving the line.
  Solving it reveals the reverse of the sheet: an unnamed night officer's note on two contradictory, anonymous telephoned orders, neither carried out and both written down. The Notebook then links to it. The code and note are labelled fictional in both footers and in the Credits, and the history is left to the existing note on the sealing of Staraya Ploshchad.
- **Puzzle state.** `$cipher` (`{ hints, solved }`) is created only on first use. Older saves are unsolved. No rule reads it, and no story passage links to the reward, so the path simulation never sets it.
- **Phase 16, the Archive of outcomes.** Four numbered case files in a dialog, opened from the title screen and from each completed ending screen.
  - Sealed files show nothing but their number and redaction bars. Documented files show the title, a one-line description and the concept, under "case closed · documented ✓", with "n of 4 outcomes documented".
  - An ending is documented only on its completed screen (for the Scapegoat, its epilogue after the questioning), and only when `setup.resolveEnding` agrees. Never in the training exercise, never on the invalid-state page.
  - Kept in `localStorage` (`kremlin-files.endings`), separate from saves and story variables. If storage is blocked, it works for the page and says so.
- **Bugs found in browser testing and fixed:**
  - on documented files, the title and summary inherited the dark dialog's light text colours (now 7.2–15.3:1 contrast);
  - a first draft rendered a hidden reward link in the unsolved log, which the path simulation would have followed, so the link is now created only after solving.
- Small changes to existing files:
  - the duty log, the Notebook, the title screen and the four completed ending screens (one link each);
  - *How to play* (the archive, and a spoiler-free line on optional puzzles);
  - Credits;
  - the simulator stubs the archive dialog, as it does the instructions;
  - the Scapegoat state-reading test allows the archive call, which reads no story state (`tests/gallery.test.mjs` checks that).
- **Simulation unchanged:** 2,293,925 states (thorough) and 1,510,025 (inattentive), none stuck, identical ending counts. No limit raised, no coverage removed.
- **235 automated tests pass** with `scripts/test.sh` (16 new: `tests/cipher.test.mjs`, `tests/gallery.test.mjs`). Deliberately bypassing the unlock check, or accepting any reading, makes them fail.
- **Browser** (Chromium, 1280 px and 390 px):
  - the puzzle found and solved on a real path, with wrong readings, hints, and save/reload/load mid-puzzle;
  - the reward read from the log and from the Notebook;
  - all four endings reached without solving;
  - the archive filled 0 → 4 on real paths, persisting through earlier saves, reloads and new games, untouched by the tutorial, and with state and autosave byte-identical around each open;
  - blocked storage, keyboard-only runs of both features, and a tutorial regression run;
  - no JavaScript errors.
- **Outstanding, not yet done:**
  - human playtesting of both features;
  - the puzzle's difficulty and time (2–4 minutes is an estimate; the bracketed word is the likeliest stumbling point);
  - Safari and Firefox compatibility (verified in Chromium only);
  - real-device accessibility (a physical phone; VoiceOver, TalkBack, NVDA).
  See `docs/secret-and-archive.md`.

## 2026-12-08 — final development, Phases 17–19: verification, polishing and release preparation
- **Historical sources** (`docs/source-audit.md`): every online source was requested.
  - 10 of the 15 cited URLs answered, and 9 had readable text, which was read for the claim each supports. The Puchenkov repository page is a JavaScript application, so its details were confirmed through Crossref and the repository's catalogue description instead. Five sites (Britannica, NPR, TASS, the Bolshaya rossiiskaya entsiklopediya, Taylor & Francis) refused scripted access or timed out, and are recorded as not opened.
  - Two DOIs were confirmed through Crossref.
  - Corrected citations:
    - the Foros account is Anatoly Chernyaev's diary;
    - the "Shenin interview" is a 1994 court report;
    - the curfew is the Moscow Commandant's Order No. 2, point 7;
    - Puchenkov now has its volume, issue and DOI;
    - Kryshtanovskaya and White's title spelling ("Élite").
  - Three new primary or secondary sources from August 1991 and 2016 were added.
- **Historical notes:**
  - *Gorbachev at Foros* gains the cut telephone lines (from Chernyaev's diary).
  - *Newspapers suspended* drops the unconfirmed "nine permitted papers" and states the eleven banned papers and *Obshchaya gazeta*'s registration on 20 August.
  - *Old Square closed* (formerly "sealed") is rewritten from a contemporary Kommersant report, removing unconfirmed claims about sealed archives.
  - Notes that remain partly verified say what remains.
- **Chronology fix:** at 14:00 on 23 August, Volkov now hears that Yeltsin *will* sign the decree suspending the Russian Communist Party; the contemporary report places the signing in the evening.
- **About page:** a research question; why interactive fiction; agency, incentives and evidence; how political science and digital humanities meet; the limits of the reconstruction; the project status updated. "Banned most newspapers" became "stopped eleven democratic Moscow newspapers from appearing" (the number the sources establish).
- **Russian:**
  - all 57 entries and every Cyrillic string reviewed (by the AI assistant, not a native speaker);
  - one transliteration made consistent ("zaveduyushchiy");
  - the transliteration system documented in the glossary;
  - the reading of 7/С ("семь дробь эс" in official speech) recorded as unverified;
  - unused entries documented.
- **Polish:**
  - the desk header reads "Москва · Moscow · after the Central Committee" in the September and December epilogues;
  - unread in-tray documents are marked "new · unread";
  - the favicon is in the page head (no more request for `/favicon.ico`);
  - long bibliography URLs wrap at phone width;
  - British spelling made consistent in the notes ("armoured", "Defence");
  - one repeated phrase in the Scapegoat epilogue;
  - version strings say "Final version".
- **Not changed:** the refresh limitation, documented instead. A tab refresh resumes from the start of the current scene; changing SugarCube's session saving on release day was judged too risky.
- **Documentation:**
  - README rewritten for submission;
  - `docs/source-audit.md` and `docs/release-checklist.md` added;
  - Phase 10–13 and Phase 12 dates corrected to 7 December from the commit timestamps;
  - a test-count typo fixed in the AI use log.
- **Verification** (Chromium only; Safari and Firefox were not available to the automated browser):
  - all four endings played on real paths, each with a tutorial replay mid-game;
  - the archive filled 0 → 4, with earlier saves, reloads and new games, untouched by the tutorial, and working with blocked storage;
  - the puzzle with wrong readings, hints, save and load;
  - a first-time tutorial run, isolation, edge cases and keyboard-only;
  - audio behaviour at the event level (nothing before the first input, mute, persistence, Russian voices only, failures harmless);
  - a layout and accessibility sweep of 17 screens at 1440, 1280, 768, 390 and 320 px (overflow, clipped controls, alt text, control names, `lang="ru"`), clean after the URL fix;
  - no failed requests; the only console message is SugarCube's own `unload` notice.

## 2026-12-08 — final documentation corrections (before manual acceptance)
- Course details added to the README, the About page, Credits and the title screen: Aiden Smith, Digital Humanities 200, Professor Hilary Havens, University of Tennessee, Knoxville, Fall 2026.
- **The press restrictions.** "Stopped the independent newspapers" overstated what the sources establish, so it now reads "stopped eleven democratic Moscow newspapers from appearing".
- **25 and 26 December are now distinguished.** Gorbachev resigned on 25 December 1991; the USSR was formally dissolved on 26 December, by Declaration No. 142-N of the Council of the Republics of the USSR Supreme Soviet (new primary source, text read).
  - The historical note on the end of the USSR now says so.
  - The README and About page say so.
  - The Survivor epilogue, set on the evening of 25 December, now says the Union "will formally cease to exist" tomorrow, not that it no longer exists.
- *How to play* now explains the refresh limitation and tells players to save to a slot before refreshing or closing the page.
- No features changed.

## 2026-12-08 — final release corrections after manual acceptance testing
Manual acceptance testing (Chrome, Safari and a phone, by the project owner) found six problems. All were corrected; no features were added.
- **Synthesized pronunciation removed.** The device voices mispronounced words. The speech code, the pronunciation setting, the Dictionary ▶ buttons and every player-facing mention are gone. The Dictionary keeps Russian, transliteration, stress marks and translations. The development record for Phases 10–13 is kept, and `docs/audio.md` explains the removal.
- **Ambience was inaudible.** Its room tone sat below 380 Hz and its hum was a pure 50/100 Hz tone, mostly below what laptop and phone speakers reproduce, and the bus was halved. It was rebuilt in the 120–1200 Hz band with audible hum harmonics and a louder clock, and the default ambience volume went from 35 to 50. Measured output at default settings rose from −44 to −35.5 dBFS RMS, just under the telephone bell (−31.9). A read-only output meter (`setup.audio.level()`) was added for these measurements.
- **English words had Russian tooltips.** Twelve `<<ru>>` uses displayed English text (for example "Urgent", "Comrades") with the dotted underline. The macro now annotates only Cyrillic text; the term still enters the Dictionary.
- **Cipher field contrast.** SugarCube's own `input:focus/:hover { background: #333 }` outranked the decoder's style and turned the field dark grey under dark text. The field now keeps dark ink on light paper in every state (17.2:1), with a visible focus outline. The terminal input gained a keyboard focus outline (it had none).
- **Sources.** Every URL was re-opened in a real browser:
  - the Bolshaya rossiiskaya entsiklopediya article had been deleted, so it was replaced with an archived copy and dropped from two notes it did not support;
  - the Britannica URL was updated;
  - TASS, NPR and Taylor & Francis turned out to be scripted-access blocks, not broken links;
  - Encyclopedia.com URLs were added;
  - the Union Treaty note named the wrong republics, now corrected.
  See `docs/source-audit.md`.
- **Mobile layout.** A last-loaded stylesheet (`src/styles/z-compact.css`) tightens spacing on phones (portrait up to 600 px; landscape up to 500 px tall). Pages are 6–13% shorter at 390 px; body text stays 16 px; small touch targets went from 17–21 px to 36–44 px; desktop is unchanged. Two overlapping note stamps in the Witness epilogue were separated.
- **Bug found while testing:** a cipher solved in one game carried into a new game started in the same browser session, because the new-game reset (`Object.assign`) never removed `$cipher`. All new-game resets now use `setup.startNewGame`, which clears every variable first. A regression test covers it.

## 2026-12-08 — bibliography links fixed after a failed human check
- **Cause:** SugarCube's automatic linking took each Chicago citation's closing full stop into the address. 20 of 21 bibliography links pointed to URLs ending in "." (for example `…/doc/590.`), which several sites answer with "not found". Earlier audits had opened the clean URLs from the data file instead of the rendered links, so they missed it.
- **Fix:** citations are rendered as HTML with explicit anchors (`setup.citationHTML`, `<<citation>>`), with punctuation outside the link. The historical-note dialogs now link their sources too. A regression test was added.
- **Strict audit:** every hyperlink was clicked in the built Bibliography and read on the rendered page (`docs/source-audit.md`). 20 were public and support their claims.
- **Kryshtanovskaya and White (paywalled, no public abstract):** the link was removed and the article is marked as not relied on. The nomenklatura note was rewritten on two readable sources: Britannica's "Nomenklatura" entry and a 2003 Moscow Times report of Kryshtanovskaya's research.
