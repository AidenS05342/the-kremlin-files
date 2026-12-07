# AI Use Log — The Kremlin Files

**Student:** Aiden Smith · Digital Humanities, University of Tennessee
**AI tool:** Claude Code (Anthropic's command-line coding assistant), model Claude Opus 5.5
**Session dates:** 18 November 2026 (one working session, interrupted once and resumed the same evening); follow-up sessions on 19 and 22 November 2026; final-development sessions from 7 December 2026
**Purpose of this log:** to document how AI was used in the project, what the student decided, what the AI generated, and how the output was checked.

> This log is a summary written by the AI at the student's request, based on the session record. The verbatim conversation is the authoritative record. Export it with Claude Code's `/export` command and attach it as an appendix (see "Exporting the full transcript" below).

---

## 1. How the work was divided

| The student decided | The AI proposed or generated |
|---|---|
| Project concept, title, setting (Moscow, 1991) and goals | Clarifying questions, asked one at a time, to develop the concept |
| The argument: 1991 as a contested transition; the political science concepts to include | Concrete options with trade-offs at each decision point |
| Centering the story on the August Coup, with an August prologue and a December epilogue | The design document and the implementation plan |
| Player role: a Central Committee staffer handling classified correspondence | All code: SugarCube macros, game logic, interface, CSS, tests, build script |
| The four endings, with two changes: the Scapegoat must build up over several decisions, and all endings must be morally ambiguous | Draft prose for the Prologue, Act I and the Survivor route; document texts; historical notes; the About page |
| Approval of the five fictional characters | Names and personalities of those characters (approved by the student) |
| Scope: 15–20 minutes, four endings; a 60–70% prototype for 23 November with listed priorities | The preliminary bibliography (from sources the AI knew; marked "awaiting verification") |
| **Platform: Twine 2 / SugarCube**, overruling the AI's initial recommendation of a hand-built site | Proposed project permission settings (applied by the student) |
| Requirements: historical accuracy, no invented citations, clear fact/fiction separation, period-plausible technology | Browser testing and screenshots |
| Approvals before each phase: design → plan → permissions → implementation; no publishing without approval | |

## 2. Session timeline

1. **Brainstorming.** At the student's request, the AI used a structured brainstorming process. Questions covered the learning goals (the student wanted players to understand 1991 as a complicated transition, using concepts such as legitimacy, authoritarianism, democratization, regime change and institutional collapse), the deadline (23 November 2026), playthrough length, the player's role, and the endings.
2. **Platform decision.** The AI first recommended a hand-built HTML/CSS/JavaScript site. The student chose **Twine/SugarCube** instead, citing prior coursework with Twine. The AI rewrote the design document for Twine.
3. **Design document approved** (`docs/superpowers/specs/2026-11-18-kremlin-files-design.md`). The student asked for duplicated sections and leftover references to the earlier option to be removed, approved the characters, and added a requirement that the in-game terminal be historically plausible rather than modern-looking.
4. **Implementation plan approved** (`docs/superpowers/plans/2026-11-18-kremlin-files-prototype.md`): 12 tasks. The student chose single-session execution.
5. **Permissions.** Mid-development, the student asked for project-specific permissions so routine builds, tests and local commits would not need approval each time. The AI proposed a configuration and the student approved it. The AI's tool was blocked from writing Claude Code settings files, so the student applied the configuration with one copy command. Approval is still required for deleting files, installing software, GitHub activity, and changes outside the project.
6. **Implementation, Tasks 1–11.** The AI built the project, tested each piece, and committed after each task (see the git history). The session was interrupted during Task 11 testing.
7. **Resumed session.** The student asked the AI to review the project state, finish Task 11, complete Task 12, prepare for GitHub Pages without publishing, and produce this log.
8. **Final review.** A separate AI reviewer instance reviewed the whole project. It found no critical problems, plus one logic bug: a terminal search in the Prologue could skip ahead to an Act I document. It also flagged several historical phrasings that overstated or could not verify facts: the Union Treaty's name, how many republics the treaty covered, the publication date of the emergency committee's appeal, and times of day. All were fixed, and the logic bug is covered by new tests.

9. **Publication (with the student's explicit approval).** The prototype branch was merged into `main` (a fast-forward, preserving every commit). A public repository was created at https://github.com/AidenS05342/the-kremlin-files and GitHub Pages enabled from `main`. The AI then played through the live site at https://aidens05342.github.io/the-kremlin-files/ from the title screen to *The Survivor* with no errors.

10. **Accessibility fix: Historical Notes contrast (22 November 2026).** The student found that the Historical Notes pop-up showed dark gray text on a dark gray background and asked the AI to fix it. The student set the requirements: warm cream or light beige text on the existing dark background, to fit the Soviet-archive look; readable headings, citations, verification labels and links; checks on desktop and mobile; no changes to historical content, game mechanics or unrelated styling; and no publishing until the student approved.
    - **Cause.** SugarCube's built-in stylesheet paints the inside of its dialog box near-black (`#111`). That covered the game's paper background, but the note text still used the dark ink colours meant for paper. Measured contrast was **1.08:1** for body text, 1.87:1 for the "Sources" heading and verification label, and 2.5:1 for the date. WCAG requires at least 4.5:1.
    - **CSS changes** (dialog section of `src/styles/base.css` only). The dark background was kept and declared explicitly. Body text became cream (`#efe4c8`); the "Sources" heading and links became brass (`#c6a368`); the date became a light stamp red (`#ec8a7c`); the verification label and citation locators became light beige (`#e0d3b4`, `#d9c9a3`); and the green and red bars beside verification labels were lightened. Long citation URLs now wrap on narrow screens. `index.html` and the Twine export were rebuilt. No text, history or game logic changed.
    - **Contrast check.** Every new colour meets **WCAG AAA (at least 7:1)**: body text 14.9:1, verification label 12.7:1, locators 11.5:1, heading and links 8.0:1, date 7.6:1.
    - **Browser testing.** On a local preview server, the AI opened a note with a body, three sources, locators and a "partly verified" label at desktop width (1280 px) and phone width (375 px), and took screenshots. On the phone, the dialog fitted the screen, URLs wrapped, and nothing scrolled sideways. The Saves dialog, which uses the same box and had the same problem, was also checked and is now readable.
    - **Automated tests:** 31 of 31 passed before and after the change.

11. **Project audit and Phase 1 of final development (7 December 2026).** After the classroom presentation, the student asked the AI for a read-only audit of the whole project, then for a first phase of "technical corrections and stabilization" with strict limits: no redesign, no new endings, no audio, images or encryption, no merging, pushing or committing until the student reviews the results.
    - **Branch.** Work is on a new branch, `final-development`; `main` remains the published version.
    - **Story consistency.** If the player typed a carbon copy of Packet 7/С in Act I, later scenes still spoke as if Volkov had the original. Act II, Act III and the Survivor epilogue now distinguish the original from the copy, using the existing state. No consequences changed.
    - **Russian.** The tooltip on ГКЧП wrongly said "state of emergency"; ГКЧП now has its own entry (State Committee on the State of Emergency). «Спасибо» and «Пакет семь-эс» now have tooltips and Dictionary entries. Russian text is marked as Russian for screen readers. «Срочно» is glossed "urgently, urgent", and ЦК КПСС shows a transliteration plus how it is said.
    - **Registry terminal.** A record count was wrong ("2 records" with one listed). A clue for the Union Treaty existed but appeared nowhere; one procedural sentence was added to the fictional Prologue circular (point 5) to place it. The signing date it mentions, 20 August, is already covered by a verified historical note. Files issued by the terminal now appear in the in-tray immediately.
    - **Saves.** The audit suspected, and a browser test confirmed, that SugarCube saved the state from the start of the current passage, so a clue marked or a file retrieved just before saving was lost. The fix copies the live state into each save (`Config.saves.onSave`), with unit tests and browser checks of clues, terminal files, document storage and the Dictionary.
    - **Accessibility.** A "Skip to story" link; focus moves to the new passage instead of the whole passage being re-read as a live region; the terminal announces each finished result once rather than character by character; the visual tooltip is hidden from screen readers, which hear a short translation instead.
    - **Verification.** 42 of 42 automated tests pass (11 new regression tests). In the browser the AI played the three Act I branches (keep the original, file it and retake it, carbon copy) through to *The Survivor* and to *The Scapegoat*, checked save and reload for each fix, checked keyboard use of the skip link, and checked desktop (1280 px) and phone (390 px) layouts. The rebuilt `index.html` matches the source.
    - **Known limit, left unchanged:** refreshing the browser tab (rather than loading a save) still resumes from the start of the current passage, because SugarCube's own session copy is only updated when the player moves to a new passage. Changing that would mean altering the save architecture, which this phase ruled out.
    - **Not done in this phase (by design):** remaining endings and branches, glossary expansion, audio, images, tutorial, and encrypted documents.

12. **Phase 2 of final development: onboarding (7 December 2026).** The professor and several classmates said the game was hard to get into. The student asked for an introduction and a *How to play* guide, with limits: no practice mode, no changes to ending logic or the loyalty/reform/survival mechanics, no unnecessary rewriting of existing passages, no images or sound, and no commit, merge or push.
    - **Briefing.** The AI wrote a one-page briefing that New game now shows before the Prologue, styled as Volkov's fictional personnel file. It introduces Moscow in August 1991, Volkov's job, the uncertainty around the Union Treaty, why correspondence matters, and the player's task and its consequences. It deliberately says nothing about the coup, Packet 7/С, the characters or the endings, and a test checks for those words. The historical statements (fifteen republics, Gorbachev's reforms, the Union Treaty due on 20 August) repeat what the game's verified notes and the Prologue bulletin already say.
    - **How to play.** A short guide to every desk instrument, with a four-step explanation of marking key phrases and unlocking restricted registry records. It opens as a dialog, not a new page, so it cannot change story variables, history or saves. This was confirmed in the browser by comparing the game state, the save slot and the autosave before and after opening it. Each claim in the guide was checked against the code (for example the "Recorded in notebook" message, the "ДОСТУП ОГРАНИЧЕН" terminal reply, and the save-to-file option).
    - **Independent decisions** (reported to the student): the guide is a dialog rather than a page; the desk bar's screen-reader label became "Desk tools"; Escape now closes all dialogs; the briefing is not autosaved, so starting and abandoning a new game does not overwrite an existing autosave.
    - **Verification.** 48 of 48 automated tests pass (6 new). Browser checks at 1280 px and 390 px: every new link, keyboard opening and closing with focus returned to the link, no sideways scrolling, and no script errors.

13. **Phase 3 of final development: ending logic and branching (7 December 2026).** The student asked the AI to make a consistent ending system in which earlier decisions matter, to reconcile a list of proposed ending requirements with the original design document, and to write path-simulation tests. Limits: no complete new storylines, no alignment mechanics, no interface redesign, no audio, images, tutorials or encryption, and no commit, merge or push.
    - **Reconciling with the design document.** The design document (§8) says exposure at or above a threshold overrides everything at the end of Act III, and otherwise the ending follows the final decision about the documents, offered only when its conditions are met. The AI kept that rule and added the student's proposed requirements as conditions: the Survivor needs the packet (original or copy) and the choice to keep it; the Witness needs the packet and a contact (Markova, whom Volkov meets only through Belova) and must disclose; the Loyalist follows surrendering the packet to Rudin or shredding it as ordered, and records relationship details for its future text; the Scapegoat follows from exposure on any route.
    - **What changed in the game.** Before this phase, the Witness and Loyalist choices in Act II jumped straight to their ending cards, skipping the exposure check, and the press could be chosen without any contact. Now every route reaches its ending through one resolution point. The Act II press and Rudin choices lead to two short scenes clearly marked "Route in development", then rejoin the story. Unavailable choices are shown struck through with a reason (for example, "You gave Packet 7/С to Rudin yourself, on Tuesday"). The prototype's Survivor route is unchanged in its text and outcomes.
    - **Path simulation.** The AI wrote a small interpreter that reads the real story passages and follows every combination of choices with the real game logic (about 114,000 distinct states, 3 seconds). It is a logic check with a simple player model (reads every document, marks every clue, searches every registry key), not a browser playthrough. It found that the Witness route ended in the Scapegoat more often than not because two steps each raised exposure; one of them was removed. The threshold itself (5) was not changed.
    - **Review by the student before committing.** The AI's first version required a buyer (Sergei) for the Survivor and fell back to the Loyalist whenever no other ending applied. The student questioned both. The AI checked the design document: it asks only that the Survivor hold the documents, so the buyer requirement was the AI's own addition and was removed, with an alternative epilogue sentence for a Volkov who kept the file without Sergei. The Loyalist is now reached only by shredding or surrendering the packet; a save with no valid decision (for example an edited one) goes to a recovery page instead of an ending. At the student's request the Scapegoat card no longer shows the exposure numbers, which remain in the game logic and tests.
    - **Independent decisions** (reported to the student): handing Rudin a carbon copy raises exposure; the terminal no longer re-issues the packet after Act I; hanging up on Sergei now continues the story instead of jumping to the Witness card; the ending cards offer "Load a saved game" instead of "Return to the last decision", which could not undo the decision.
    - **Verification.** 86 of 86 automated tests pass (38 new: unit tests of the decision rules, path simulation, story checks). In the browser the AI played the Survivor route from the title screen to the epilogue, and checked the Loyalist route with a carbon copy, the Witness route, the Scapegoat on the Witness route, a save made in the older format, the onboarding, and the phone layout, with no script errors.

14. **Phase 4 of final development: alignment and relationships (7 December 2026).** The student asked the AI to make the loyalty, reform and survival motivations and the four characters' trust affect play, without visible meters, without letting alignment pick the ending, and without writing the Witness, Loyalist or Scapegoat storylines.
    - **Audit.** The AI listed every place the variables are written and read (`docs/mechanics.md`). Alignment was recorded throughout but used only for one Notebook sentence; Markova's trust and several flags were never used.
    - **A soft lock the earlier tests had missed.** The audit showed that a player who had not marked both clues, and whom Zaitsev did not trust, could not get Packet 7/С and could only loop between the desk and the terminal. The Phase 3 simulator had missed it because it modelled a thorough player and only detected dead ends. The AI added less attentive player models and a check for states that can never reach an ending; with the fix removed, the check finds 456 such states. The fix offers a costly fallback: Volkov signs for the card in his own name (+1 exposure).
    - **What changed.** Alignment now colours several descriptions and opens one Act III opportunity per strong motivation. Trust now governs access (Rudin's signature, Zaitsev's card and key), confidences (Belova), protection or denunciation (Rudin) and source protection (Markova). Earlier answers to Rudin and Belova are remembered in dialogue. The Notebook describes each character in words. The Phase 3 ending rules are unchanged.
    - **Balancing with the simulation.** The AI measured, for each leaning, which endings remain open at the final decision. A first version made the reform motivation far riskier than the others; the AI reduced one penalty and, as the student's brief asked for Markova's trust to shape disclosure, let a trusting Markova protect her source. Loyal players are safest but seldom still hold the packet; survival-minded players are safe but seldom have a press contact; reform-minded players have the best access to the Witness and the highest risk. The exposure threshold (5) was not changed.
    - **A bug the simulation caught.** In one draft Belova's ability to reconnect Volkov with Markova also satisfied the Act III contact check, so a player could disclose to a journalist he had never been reconnected with. The Phase 3 invalid-state guard sent these paths to the recovery page, which is how the simulator noticed; the check was moved to Act II only.
    - **Verification.** 109 of 109 automated tests pass (23 new). Browser checks of high- and low-trust versions of the Act I desk, Belova's call, Zaitsev's archive scene, Belova's reconnection, Rudin's Act III order and question, the three opportunities, the Notebook, the onboarding, and a full Survivor playthrough, with no script errors.

## 3. Software installed or downloaded

- **Tweego 2.1.1** (a Twine compiler), downloaded into the project's `tools/` folder with the student's explicit approval. Nothing else was installed.

## 4. How AI output was verified

- **Automated tests (31 as of 22 November 2026; 42 after Phase 1, 48 after Phase 2, 86 after Phase 3 and 109 after Phase 4, 7 December 2026)**, run with `node --test tests/`. They check that every story link leads to an existing passage, that there are no dead ends, and that every Russian word, historical note, clue and document referenced in the story exists. They check that every historical note cites a source in the bibliography, and they test the game rules: trust limits, clue recording, terminal search and ending selection.
- **Browser playthroughs** on a local preview server, including:
  - the full route from the title screen to *The Survivor*;
  - two Prologue runs (first choice and last choice everywhere), with all scores checked against the plan;
  - three Act I paths: the terminal route, the archivist route, and the journalist call that only rings when the reformist colleague trusts Volkov;
  - the Scapegoat threshold;
  - save/Continue, phone-width layout, reduced-motion mode and text contrast.
- **Bugs found and fixed during testing** included:
  - CSS class names clashing with SugarCube's page tags;
  - two script files sharing a name;
  - an incorrect expression syntax that broke the Back links on the academic pages (a regression test now guards against it);
  - documents overflowing on phone screens.

## 5. Historical accuracy: limits and cautions

- The AI wrote the historical notes and bibliography from its own training knowledge, **without consulting library sources during the session**. To respect the student's rule against invented citations:
  - every source was at first marked **"awaiting verification"** on the in-game Bibliography page;
  - every historical note at first said **"page-level citations pending verification"**;
  - both labels were replaced after the verification passes of 19 November (below): sources now carry a checked/unchecked flag, and each note shows its own verification status;
  - details the AI was not confident of were removed, such as a journal page range and the exact minute the Soviet flag was lowered.
- The in-game registry terminal is labelled in-game as a **reconstruction**. Soviet ES-1841 computers existed, but their use in this specific office is not documented.
- **Bibliography verification (19 November 2026).** At the student's request, the AI checked every bibliography entry by web search against library catalogue records, publisher listings and the National Security Archive's own pages. The check covered author, title, publisher or venue, and year.
  - All 14 entries were confirmed and marked `verified: true`.
  - Corrections and additions: the page range and DOI for Kryshtanovskaya & White (711–33); series names for Solnick and Beissinger; the specific National Security Archive briefing book (No. 357, ed. Savranskaya, 2011); the samizdat reprint of Yeltsin's appeal; and the removal of an unconfirmed claim about where the emergency committee's appeal was printed.
- **Historical-note verification (19 November 2026).** At the student's request, the AI extracted the claims in all 15 historical notes and checked each against accessible sources by web search. These included primary documents (decrees No. 79 and No. 169, the emergency committee's Resolution No. 2, Gorbachev's 24 August statement and the Moscow curfew order), reference works (Britannica, *Bol'shaia rossiiskaia entsiklopediia*, *Encyclopedia of Russian History*), and contemporary or later reporting.
  - **Results:** 9 notes verified, 5 partly verified (each states in-game what remains), and 1 labelled a reconstruction.
  - **Corrections:** the 23 August decree suspended the Communist Party *of the RSFSR*; Gorbachev's refusal at Foros is his account and was disputed by Varennikov; "the only fatalities in Moscow" and the attribution of the Old Square sealing to the city authorities were removed as unsupported; the press ban is now tied to Resolution No. 2; and the Party telegram's wording is marked unconfirmed.
  - **No page numbers in the scholarly books could be confirmed**, so none were added. Fifteen new sources were added to the bibliography, and none were removed.
- **Still open:** the items listed as "Still to check" in the five partly verified notes, and page numbers in the scholarly books.
- All characters, documents and conversations are fictional and are labelled as such in the game.

## 6. Decisions the AI made on the student's behalf

During implementation the AI recorded each judgement call. Examples:
- replacing a planned "Party Programme circular" with a fictional procedural circular, to avoid an unverified historical claim;
- adding small transition scenes so that phone calls ring before they are answered;
- adding an option to phone the journalist at the final decision when the player has that contact;
- exporting a ready-to-import Twine file on every build so the student can keep editing in Twine 2.

Each was reported to the student at the end of development.

## 7. Exporting the full transcript

The verbatim conversation (every prompt and response, including the student's own wording) is stored by Claude Code on this computer. To include it with the assignment:

1. In Claude Code, run **`/export`** and choose to save the conversation to a file. Save it to `docs/ai-session-transcript.txt`, or attach it separately.
2. Claude Code's raw session files are also stored under `~/.claude/projects/` in a folder named after this project. They are JSON Lines files, best treated as backup.
3. The git history (`git log`) is a timestamped record of each development step. Every AI-authored commit is marked `Co-Authored-By: Claude`.
