# Mechanics reference

How the game's hidden variables are written and read, as of Phase 7 (7 December 2026), when all four endings are complete. Code:
`src/scripts/logic/state.js`, `endings.js`, `alignment.js`, `witness.js`, `loyalist.js`, `scapegoat.js`; texts in `src/scripts/data/`.

Nothing here is ever shown to the player as a number. The Notebook describes Volkov's
state of mind and the people around him in words; characters change their tone.

## 1. Political alignment (`$pulls`: loyalty, reform, survival)

Competing motivations, not moral categories. A player can be strong in several.

**Written by**

| Where | Choice | Effect |
|---|---|---|
| P_Archive | ask Zaitsev gently / press him / drop it | survival +1 / reform +1 / survival +1 |
| P_Corridor | agree with Belova / deflect / warn her | reform +1 / survival +1 / loyalty +1 |
| P_Call_Rudin | admit the slip / ask what is in it | loyalty +1 / reform +1 |
| A1_Briefing | comply eagerly / quietly / ask on what legal basis | loyalty +2 / survival +1 / reform +1 |
| A1_Zaitsev | promise to keep him out of it | survival +1 |
| A1_Call_Belova | tell her / say nothing / report her | reform +2 / survival +1 / loyalty +1 |
| A1_Call_Markova | refuse | survival +1 |
| A1_Evening (`decideFiling`) | file / keep / carbon copy | loyalty +1 / survival +1 / reform +1 and survival +1 |
| A2_Archive (`decideRoute`) | insurance / press / Rudin | survival +2 / reform +2 / loyalty +2 |
| A2_Call_Aide | promise Sergei something | survival +1 |
| A2_Meeting (`tellMarkovaWhy`) | tell Markova why: reform / loyalty / survival / say nothing | +1 to the motivation named; nothing for silence |
| A2_Rudin (`answerRudin`) | "nobody" while hiding a carbon copy / hand over the copy / tell him about Belova | survival +1 / loyalty +1 / loyalty +1 |
| A2_Rudin_Margin (`pledgeToRudin`) | "it belongs to the Party" / "I never saw the margin" / "who gave it to you?" | loyalty +1 / survival +1 / reform +1 |
| A3_Shredder (`cardIndex`) | feed the card index to the shredder | loyalty +1 |
| A3_Question (`askWhoWrote`) | ask who wrote the list | reform +1 |
| A3_Order (`decideFinal`) | comply or carry it to Rudin | loyalty +1 |

**Read by** (`setup.leaning`, `setup.committed`, threshold `setup.COMMITTED = 3`)

- *Leaning*: the strongest motivation if it leads, "torn" if the top two are level, "undecided" below 2. Colours: the Notebook's state of mind (`setup.stateOfMind`, with three "torn" lines); one sentence in A1_Evening; Zaitsev's advice in A2_Archive; one sentence each in the Survivor and Loyalist epilogues. (The Witness epilogue uses the motive Volkov gave Markova instead, `witnessMotive`.)
- *Committed* (≥ 3) opens one Act III opportunity per motivation (`setup.alignmentOptions`):

| Motivation | Opportunity at A3_Order | Advantage | Cost |
|---|---|---|---|
| Loyalty | Carry Packet 7/С to Rudin yourself (needs the packet; not offered when Rudin has just handed it back) | Rudin's trust +1, which may earn his protection | It is a Loyalist decision; a carbon copy handed over raises exposure +1 |
| Reform | Ask Rudin who wrote the list (once) | Rudin's answer; recorded for the Witness | +1 exposure if Rudin already distrusts Volkov |
| Survival | Leave by the service gate with the packet (needs the packet) | Avoids the +1 exposure of carrying it past the policeman | Rudin still names a Volkov he distrusts; no Witness from this choice |

Alignment never decides the ending. The final decision and the documents do (see §5).

## 2. Character trust (`$trust`, −3 … +3)

**Written by**

| Character | Raised by | Lowered by |
|---|---|---|
| Rudin | admitting the slip (+1); complying eagerly (+1); reporting Belova (+1); giving him the file in Act II (+1); handing him the carbon copy (+1); telling him about Belova (+1); "I never saw the margin" (+1); carrying it to him in Act III (+1); signing his record of destruction (+1) | asking what is in the packet (−1); asking on what legal basis (−1); "it belongs to the Party" (−1); "who gave it to you?" (−1, unless he already trusts Volkov ≥ 2); refusing to sign his record (−1) |
| Belova | agreeing with her (+1); telling her about the draft (+2) | warning her (−1); reporting her call (−2); telling Rudin about her in Act II (−2) |
| Zaitsev | asking gently (+1); thanking him (+1); promising to protect him (+1); helping him carry the card index out (+1) | pressing him (−1); giving Markova his register (−1, A3_Call_Markova); feeding the card index to the shredder (−1) |
| Markova | agreeing to meet (+1); arranging the handover in Act II directly with her (+1; not when Belova reconnects them); letting her read the file on the boulevard (+1, A2_Meeting_Paper); giving her the register entry to check (+1, A3_Call_Markova) | — |

**Read by**

| Character | Level | Effect |
|---|---|---|
| Rudin | ≥ 2 | Act I: will sign for the restricted card (A1_Rudin_Access). Act III: protects a Volkov who complies or surrenders (−1 exposure); tells him so; answers his question frankly |
| Rudin | ≤ −1 | Act III: writes down the name of a Volkov who keeps or discloses the packet (+1 exposure); notes a reform question (+1) |
| Rudin | stance (protects / names / neutral) | A2_Meeting_End: whether he asks where Volkov was; A3_Call_Markova: whether he is listening in the corridor |
| Rudin | ≥ 2 (stance protects) | Act II (A2_Rudin…End): almost grateful; confides about the margin; answers a question. Act III: hands back the packet he was given on Tuesday (`rudinReturnsPacket`); asks for Volkov's name next to his on the record. Loyalist epilogue: finds Volkov work; "you believe him, most days" |
| Rudin | ≤ −1 (stance names) | Act II: "Why not on Monday?"; covers the margin; writes the question down. Act III: "Sign it. I am not asking." Loyalist epilogue: Volkov is not among those he found work for |
| Rudin | other levels | Witness epilogue (≥ 1: "he was fond of you"; ≤ −1: "he always knew what you were"); Survivor epilogue (≥ 1: asks a pension favour; otherwise unemployed); Loyalist card (≥ 2: vouches for Volkov; ≤ −1: distrusts him) |
| Belova | ≥ 1 | Act I: shares that the Russian government is listing who signed what; passes Markova Volkov's number (A1_Markova_Ring). Survivor epilogue |
| Belova | ≥ 2 | Act II: if Volkov turned Markova away, can put them back in touch (`belovaCanReconnect`); A2_Meeting_End: her message that she is staying at the White House; Witness epilogue: still invites him to dinner |
| Zaitsev | ≥ 1 | Act I: pulls the restricted card from box twelve. Act III (A3_Shredder): asks Volkov to help him save the card index |
| Zaitsev | ≥ 2 | Act II: lends the key to box twelve, so retrieving a filed packet adds no exposure |
| Zaitsev | ≥ 2 | Loyalist epilogue: still nods to Volkov in the street (when the index was not at issue) |
| Zaitsev | any | Act II: whether he offers tea (warm / neutral / cool) |
| Markova | ≥ 2 (`warm`) | A2_Meeting: has already made up her mind about him; A2_Meeting_End and A3_Call_Markova: promises to keep his name out. Act III: protects her source, so disclosure adds no exposure. Witness epilogue: never prints his name; rings to ask how he is |
| Markova | 1 | A3_Call_Markova: "I will do what I can about your name". Witness epilogue: sends a copy of the issue with a note |
| Markova | ≤ 0 | A2_Meeting: looks at him like an unsigned document; makes no promise. Witness epilogue: thanks Irina, not him; does not call again |
| All | any | Notebook "People" lines, from Act I on (`setup.peopleNotes`, texts in `data/relations.js`); Markova reconnected through Belova is described as listening "for Irina's sake" only while her own trust is 0 or below |

## 3. Exposure (`$exposure`; Scapegoat at `setup.EXPOSURE_THRESHOLD = 5`)

Raised by: lying to Rudin or asking him about the packet (+1, Prologue); asking on what legal basis (+1); telling Belova (+1); agreeing to meet Markova (+1); typing a carbon copy (+1); opening the briefcase for Markova on the boulevard (+1); signing Rudin's record of destruction (+1); signing for the restricted card (+1); taking a filed packet back out without Zaitsev's key (+1); handing Rudin a carbon copy (+1); keeping the packet and walking past the policeman (+1); disclosing without Markova's protection (+1); Rudin naming the defiant (+1); a reform question to a hostile Rudin (+1).
Lowered by: Rudin's protection of the obedient (−1, not below 0).
Read only at A3_Exit, by `setup.resolveEnding`, the same way on every route. The Scapegoat ending explains it in the story's terms: the investigator's file lists the records Volkov actually left (§9), never a number.

## 4. Document access: Packet 7/С (Act I)

Four ways in, so that no player is locked out (`setup.packetAccess`):

1. Registry terminal search for `7/С` with both clues marked (packet number and 14.08.91 registration date).
2. Zaitsev pulls the card (trust ≥ 1).
3. Rudin signs the request (trust ≥ 2).
4. Volkov signs for the card under his own name: always available, +1 exposure.

Before Phase 4, a player who had not marked both clues and was not trusted by Zaitsev could only loop between the desk and a terminal answering "access restricted". The path simulation confirmed the loop (456 states with no way to an ending) and confirms it is gone.

No other record was restricted further. Other documents need no clues: the draft telegram (Act I) and the intercept (Act II) arrive in the tray. After the Act I decision the terminal no longer re-issues the packet.

## 5. Ending resolution (unchanged from Phase 3)

`setup.ENDINGS` maps each ending to its first passage: Epilogue_Survivor, Epilogue_Witness, Epilogue_Loyalist, and Scapegoat_Questioning (which leads to Epilogue_Scapegoat). Final decision → ending, if the documents match it (`setup.endingProblem`): kept → Survivor; disclosed (needs Markova) → Witness; destroyed or surrendered → Loyalist; exposure ≥ 5 overrides all three → Scapegoat. Invalid states go to `Ending_Unresolved`. Alignment and trust change only the circumstances, the opportunities and exposure.

Circumstance keys for the ending texts:
- `setup.loyalistCircumstances` (`loyalist.js`, used by Epilogue_Loyalist and A3_Shredder, §8): handedPersonally / surrenderedEarly / returnedByRudin / shreddedHimself, rudinProtected, leaning-*, rudinVouches / rudinDistrusts, reportedBelova, confessedBelova, zaitsevAlly, copyExisted, hidCopy, copyToRudin, pledge-(party | man | question), indexSaved / indexFed / indexAlone, signedAct / refusedAct, toldRudin / liedToRudin. (The flag `shreddedOriginal`, set by `decideFinal`, tells whether Volkov fed the original in himself.)
- `setup.scapegoatCircumstances` (`scapegoat.js`, the only way Scapegoat_Questioning and Epilogue_Scapegoat read the game, §9).
- `setup.witnessCircumstances` (used by Epilogue_Witness, §7): originalGiven / copyGiven, viaBelova, markovaTrusts / markovaWilling / markovaWary, arrangedEarly, askedWhoWrote, belovaCorroborates, sourceProtected, showedEarly, registerGiven, promiseBroken, motive-(reform | loyalty | survival | silent | unasked), sergeiWaiting.

## 6. Story flags

All flags are listed with a one-line description in `setup.FLAGS` (`endings.js`); a test rejects any flag not listed there.

**Now read in gameplay (Phase 4):** `liedToRudin` and `askedRudin` (Rudin remembers them at the Act I briefing; a lie is recalled in Act III if Volkov holds the packet); `toldBelova` (Markova mentions it in A1 and A2; Witness epilogue corroboration); `pressArranged` (A3_Call_Markova; Witness circumstances); `promisedZaitsev`, `aideContact`, `signedForPacket` and `askedWhoWrote` are also read by the Witness route; `markovaRefused` (Notebook; Belova's reconnection).

**No flag is reserved any more (Phase 7).** The flags kept for the Scapegoat are now read by it: `aideRefused` and `aideContact` (Sergei's list), `rudinSigned` (the request in the file), `signedForPacket` (the restricted register), `rudinNamedYou` (Rudin's notebook), `signedAct` (the record of destruction), `promisedZaitsev` (whether Volkov's account names him), `serviceGate` (the note from the gate), and many others listed in §9.

`toldRudin`, `liedToRudin`, `askedRudin`, `rudinSigned`, `reportedBelova`, `handedPersonally` and the Phase 6 flags (`rudinAnswer`, `hidCopy`, `confessedBelova`, `rudinPledge`, `packetReturned`, `shreddedOriginal`, `savedIndex`, `fedIndex`, `signedAct`, `refusedAct`) are read by the Loyalist route.

`markovaProtects`, `markovaViaBelova`, `askedWhoWrote`, `witnessMotive`, `showedMarkova` and `gaveRegister` are read by the Witness epilogue.

## 7. The Witness route (Phase 5)

Passages: `A2_Press` → `A2_Meeting` → `A2_Meeting_Paper` → `A2_Meeting_End` → `A2_Night` (Act II, press route only); `A3_Call_Markova` (Act III, from the disclosure link at A3_Order, on any route with the file and the contact); `Epilogue_Witness`. Logic: `src/scripts/logic/witness.js`.

| Where | Choice | Effect |
|---|---|---|
| A2_Meeting (`tellMarkovaWhy`) | reform / loyalty / survival / say nothing | +1 to that motivation; `witnessMotive`; Markova's reply; a line in the epilogue |
| A2_Meeting_Paper (`showMarkova`) | open the briefcase on the bench | Markova +1, exposure +1, `showedMarkova`; she reads it (original: "a document"; copy: "your typing"); the man on the next bench leaves |
| A2_Meeting_Paper | keep the briefcase shut | nothing; "a rumour with a registration number" |
| A3_Call_Markova | "I'm on my way" | `decideFinal('disclosed')` |
| A3_Call_Markova (`giveRegister`) | give her the registration entry to check | Markova +1 (applied before `decideFinal`, so it can earn her protection), Zaitsev −1, `gaveRegister`; the label says the register is Zaitsev's, and that Volkov promised him if he did |
| A3_Call_Markova | put the receiver down | back to A3_Order with nothing changed: every final choice is still open |

Rules unchanged: disclosure needs the file and `markovaContact` (`finalOptions`); Markova protects her source at trust ≥ 2; exposure ≥ 5 at A3_Exit is the Scapegoat whatever was decided. The press route does not force the Witness (all four endings are reachable from it), and the Witness is reachable without it (insurance route with a direct contact: `motive-unasked`).

Balance (thorough-player simulation, share of disclosures that end as the Witness rather than the Scapegoat): about 57–67% when the briefcase stays shut, 26–46% when it is opened in public, for a player Markova already trusts; for a player reconnected through Belova, opening it and then giving her the register restores her protection (52–62%). Opening the briefcase is a real risk whose reward is narrative and, for a wary Markova, her trust.

## 8. The Loyalist route (Phase 6)

Passages: `A2_Rudin` → `A2_Rudin_Margin` → `A2_Rudin_End` → `A2_Night` (Act II, Rudin route only); `A3_Shredder` → `A3_Act` → `A3_Exit` (Act III, after every compliance: shredding or carrying the packet to Rudin, on any route); `Epilogue_Loyalist`. Logic: `src/scripts/logic/loyalist.js`.

**Change to an existing rule.** Since Phase 3, `decideRoute('rudin')` surrendered the carbon copy together with the original (+1 exposure). It now surrenders the original only; the copy is Volkov's answer to Rudin's question in A2_Rudin. Handing it over still costs +1 exposure. Ending requirements are unchanged.

| Where | Choice | Effect |
|---|---|---|
| A2_Rudin (`answerRudin`) | "Nobody" | if he has a carbon copy: it stays in his drawer (`hidCopy`), survival +1; the label says so |
| A2_Rudin | hand over the carbon copy (if any) | copy surrendered, exposure +1, Rudin +1, loyalty +1 |
| A2_Rudin | tell him about telling Belova (if he did, and did not report her) | Rudin +1, Belova −2, loyalty +1, `confessedBelova`; a carbon copy, if any, stays hidden |
| A2_Rudin_Margin (`pledgeToRudin`) | "It belongs to the Party…" | loyalty +1, Rudin −1 |
| A2_Rudin_Margin | "I never saw the margin" | survival +1, Rudin +1 |
| A2_Rudin_Margin | "Who gave it to you to initial?" | reform +1; Rudin −1 unless he already trusts Volkov (≥ 2), in which case he half-answers |
| A3_Order (`rudinReturnsPacket`, on arrival) | — | on the Rudin route, if Rudin trusts Volkov (≥ 2) he hands back the packet (and a surrendered copy) for Volkov to shred: `packetReturned`; keeping, disclosing (with a contact), the service gate and complying all reopen. Once only |
| A3_Shredder (`cardIndex`, only if Zaitsev trusts Volkov ≥ 1) | help carry the card index out / feed it in | Zaitsev +1 / Zaitsev −1, loyalty +1 |
| A3_Act (`signAct`) | sign Rudin's record of destruction / refuse | Rudin +1, exposure +1 / Rudin −1 |

The Rudin route does not force the Loyalist ending: a returned packet or a hidden carbon copy keeps every ending open (the simulation reaches all four from the Rudin route). Signing the record happens before `A3_Exit`, so it can make a compliant Volkov the Scapegoat.

Balance (thorough-player simulation, share of compliance endings that are the Loyalist rather than the Scapegoat, Rudin route): 91% without signing and without handing over a copy; 75% after signing; 44% after handing over the copy; 16% after both.

## 9. The Scapegoat ending (Phase 7)

**Resolution unchanged.** Exposure ≥ 5 at A3_Exit, on any route and after any final decision, is the Scapegoat (`setup.resolveEnding`). The ending is now a short sequence rather than a card: `A3_Exit` → (`setup.endingPassage`) → `Scapegoat_Questioning` (16 September 1991) → `Epilogue_Scapegoat` (25 December 1991). Both passages are tagged `ending`; the explorer stops at the first, as at every other ending.

**One decision, narrative only.** At the questioning Volkov answers the investigator (`setup.answerInvestigator`, flag `scapegoatAnswer`): tell everything from the twelfth / answer only what is asked / "I did what I was instructed to do" / "Why am I in this chair, and not the men who wrote the list?". It changes no trust, exposure or packet state and cannot leave the ending; it shapes the epilogue's first paragraph (and whether Zaitsev's name is in his account).

**The file is built only from what the player did** (`setup.scapegoatCircumstances`):

| Key | From | In the story |
|---|---|---|
| decision-*, heldOriginal / heldCopy, originalGiven / copyGiven, handedPersonally / surrenderedEarly, shreddedHimself / boxTwelve, returnedByRudin, copyTyped, hidCopy | final decision and packet state | the investigator's reading of the route: keeping it "for something"; a copy that makes him witness or author; the press without accountability; destruction after the decree; a superior's word |
| listAtDoor / listOfStaff / serviceGate | how he left on 23 August | the first page of the file |
| restrictedRegister | `signedForPacket` | his signature in the restricted register |
| rudinRequest | `rudinSigned` | Rudin's request in Volkov's name |
| rudinNotebook | `rudinNamedYou` | a page from Rudin's notebook |
| destructionRecord | `signedAct` | his signature on the record of destruction |
| belovaReport / belovaConfession | `reportedBelova` / `confessedBelova` | Rudin's memorandum about Belova |
| boulevard | `showedMarkova` | an unsigned report of the meeting on Chistye Prudy |
| printedName | disclosed without `markovaProtects` | a newspaper cutting with his name |
| legalQuestionRecorded, lieRecorded | `a1Brief: questioned`, `liedToRudin`, only when Rudin blames him | Rudin's notebook remembers them against him |
| rudinBlames / rudinTried / rudinSilent | `rudinNamedYou` or trust ≤ −1 / `rudinProtected` or trust ≥ 2 / otherwise | Rudin protects himself, tries to help, or says he initialled a hundred papers a day |
| zaitsevConfirms / zaitsevRegister / zaitsevSilent, promisedZaitsev | Zaitsev trust ≥ 1 (and not `gaveRegister`, not `fedIndex`) / `gaveRegister` / otherwise | the register shows the packet came by courier before Volkov saw it; or Zaitsev says only what it shows; or nothing |
| belovaStatement / belovaBetrayed / belovaDistant | `toldBelova` with Belova trust ≥ 1 / reported or named her / otherwise | a statement that helps and harms; silence; a message of regret |
| markovaKeptName / markovaPrinted / markovaNoDocument | disclosure with or without protection / contact without disclosure | what Markova can and cannot do |
| sergeiCalled / sergeiPromiseBroken / sergeiRefused | `aideContact` and kept / `aideContact` otherwise / `aideRefused` | one call that did not help; a broken promise; not on their list |
| mixed / lean-* | `setup.leaningKey` (torn or undecided = mixed) | how the file, and Volkov, read his motives |
| answer-* | `scapegoatAnswer` | the epilogue's first paragraph |

No record appears unless the player's own decision created it (tests check a clean state shows none). The epilogue states no charge, conviction or imprisonment: he has been questioned, not charged, and not told he will not be.

## 10. Simulation performance (Phase 7)

- **Sequential runs.** `scripts/test.sh` runs `node --test --test-concurrency=1 tests/`, so the two exhaustive simulations no longer run side by side. Measured peaks: thorough about 2.7 GB, inattentive about 1.8 GB (the machine has 18 GB; Node's default heap limit is about 4.1 GB per process). The whole suite takes about 3 minutes.
- **No state growth.** The Scapegoat sequence follows the ending's resolution, so the explored graph is unchanged: 2,255,451 states (thorough) and 1,485,423 (inattentive), 75% and 50% of the unchanged 3,000,000 limit.
- **Exhaustive coverage of the sequence.** Because the two Scapegoat passages read the game only through `setup.scapegoatCircumstances` (enforced by a test), two Scapegoat states with the same circumstance list produce the same questioning and epilogue. The path tests therefore play every distinct list reached (13,738 thorough, 11,972 inattentive, out of 260,160 and 185,644 Scapegoat states) through all four answers to the epilogue: about 55,000 playthroughs in about 5 seconds.
- **Compact bookkeeping** from Phase 6 is retained.
- **Narrative-only state, identified but not excluded.** These flags are read only by text and circumstance functions, never by a condition that offers or withholds a choice or changes trust, exposure or the packet: `witnessMotive`, `showedMarkova`, `gaveRegister`, `rudinAnswer`, `rudinPledge`, `savedIndex`, `fedIndex`, `signedAct`, `refusedAct`, `shreddedOriginal`, `pArchive`, `a1Brief`, `scapegoatAnswer`. (Their mechanical effects are applied when they are set.) Excluding them from de-duplication would merge states that differ only in later text; it was not needed this phase, so they remain part of the state key and every narrative combination is still explored.

## 11. Documents and Russian (Phases 8–9)

No mechanics changed. The additions are reading material, two optional conversations and vocabulary.

- **Optional documents** (`setup.documents` d6–d9), delivered to the in-tray by `pushUnique` (once, on every route): d6 access list for box twelve and d7 Rudin's instruction for the emergency period (A1_Briefing), d8 the duty officer's log (A2_Archive), d9 the memorandum on the safekeeping of documents (A3_Order). No story passage links to them and nothing reads whether they were read; no clues; every one has a way back. d8's entries are conditional on what happened (Belova's call reported, Markova's call taken or refused).
- **Packet 7/С** (D4_List) has an inventory of contents (Appendix 2 "not in the packet") and a short "Why this packet matters".
- **Clarification scenes** with no state change: P_Box_Twelve (from P_Terminal_Hint) and A2_Archive_Ask (from A2_Archive). Each returns to its scene with identical variables.
- **Glossary**: 57 entries (13 new); a `stress` field on 49 of them.
- **Simulation**: the two clarification scenes add 38,474 states (thorough: 2,293,925) and 24,602 (inattentive: 1,510,025), about 1.7%; the ending counts are identical to Phase 7, and no state is stuck.

## 12. The training exercise does not touch these variables (Phase 14)

The interactive tutorial (`docs/tutorial.md`) runs on a separate **training state** (`setup.trainingState`): a new game's variables plus a `tutorial` record. While it runs, the player's own state is kept aside as a save-equivalent copy, and it is put back unchanged afterwards. The tutorial's practice decisions use `setup.addPull` and `setup.addExposure`, so the Notebook's state-of-mind line is the real one, but only on the training state. They never reach the player's `$pulls`, `$exposure`, `$trust`, `$flags`, `$docs`, `$clues` or any ending rule.

`Config.saves.isAllowed` refuses every save while the training state is loaded (`setup.isTraining`: the variables contain `tutorial`) and while the player's game is being restored. Nothing in sections 1–11 changed.

## 13. The coded entry and the Archive of outcomes (Phases 15–16)

- **`$cipher`** (`{ hints, solved }`) is created only when the player first uses the decoding slip in the duty officer's log (`setup.cipherState`). Absent from new games and older saves, which means unsolved. Read only by the slip and the Notebook (`setup.cipherSolved`). No rule in `src/scripts/logic/` reads it. It is not in `setup.FLAGS`, because it is not a story flag. The path simulation never sets it, because nothing in a story passage links to the reward. See `docs/secret-and-archive.md`.
- **The Archive of outcomes** is not story state. It is a list of ending keys in `localStorage` (`kremlin-files.endings`), written when a completed ending screen is shown and `setup.resolveEnding` agrees (`setup.outcomeToRecord`), never from the training state.
- Neither changes alignment, trust, exposure, the packet, any choice or any ending. Sections 1–12 are unchanged.
