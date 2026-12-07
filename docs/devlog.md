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
