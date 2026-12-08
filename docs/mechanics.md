# Mechanics reference

How the game's hidden variables are written and read, as of Phase 5 (7 December 2026).
It is meant to guide the Loyalist and Scapegoat writing phases. Code:
`src/scripts/logic/state.js`, `endings.js`, `alignment.js`, `witness.js`; texts in `src/scripts/data/`.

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
| A3_Question (`askWhoWrote`) | ask who wrote the list | reform +1 |
| A3_Order (`decideFinal`) | comply or carry it to Rudin | loyalty +1 |

**Read by** (`setup.leaning`, `setup.committed`, threshold `setup.COMMITTED = 3`)

- *Leaning*: the strongest motivation if it leads, "torn" if the top two are level, "undecided" below 2. Colours: the Notebook's state of mind (`setup.stateOfMind`, with three "torn" lines); one sentence in A1_Evening; Zaitsev's advice in A2_Archive; the Loyalist card; one sentence in the Survivor epilogue. (The Witness epilogue uses the motive Volkov gave Markova instead, `witnessMotive`.)
- *Committed* (≥ 3) opens one Act III opportunity per motivation (`setup.alignmentOptions`):

| Motivation | Opportunity at A3_Order | Advantage | Cost |
|---|---|---|---|
| Loyalty | Carry Packet 7/С to Rudin yourself (needs the packet) | Rudin's trust +1, which may earn his protection | It is a Loyalist decision; a carbon copy handed over raises exposure +1 |
| Reform | Ask Rudin who wrote the list (once) | Rudin's answer; recorded for the Witness | +1 exposure if Rudin already distrusts Volkov |
| Survival | Leave by the service gate with the packet (needs the packet) | Avoids the +1 exposure of carrying it past the policeman | Rudin still names a Volkov he distrusts; no Witness from this choice |

Alignment never decides the ending. The final decision and the documents do (see §5).

## 2. Character trust (`$trust`, −3 … +3)

**Written by**

| Character | Raised by | Lowered by |
|---|---|---|
| Rudin | admitting the slip (+1); complying eagerly (+1); reporting Belova (+1); giving him the file in Act II (+1); carrying it to him in Act III (+1) | asking what is in the packet (−1); asking on what legal basis (−1) |
| Belova | agreeing with her (+1); telling her about the draft (+2) | warning her (−1); reporting her call (−2) |
| Zaitsev | asking gently (+1); thanking him (+1); promising to protect him (+1) | pressing him (−1); giving Markova his register (−1, A3_Call_Markova) |
| Markova | agreeing to meet (+1); arranging the handover in Act II directly with her (+1; not when Belova reconnects them); letting her read the file on the boulevard (+1, A2_Meeting_Paper); giving her the register entry to check (+1, A3_Call_Markova) | — |

**Read by**

| Character | Level | Effect |
|---|---|---|
| Rudin | ≥ 2 | Act I: will sign for the restricted card (A1_Rudin_Access). Act III: protects a Volkov who complies or surrenders (−1 exposure); tells him so; answers his question frankly |
| Rudin | ≤ −1 | Act III: writes down the name of a Volkov who keeps or discloses the packet (+1 exposure); notes a reform question (+1) |
| Rudin | stance (protects / names / neutral) | A2_Meeting_End: whether he asks where Volkov was; A3_Call_Markova: whether he is listening in the corridor |
| Rudin | other levels | Witness epilogue (≥ 1: "he was fond of you"; ≤ −1: "he always knew what you were"); Survivor epilogue (≥ 1: asks a pension favour; otherwise unemployed); Loyalist card (≥ 2: vouches for Volkov; ≤ −1: distrusts him) |
| Belova | ≥ 1 | Act I: shares that the Russian government is listing who signed what; passes Markova Volkov's number (A1_Markova_Ring). Survivor epilogue |
| Belova | ≥ 2 | Act II: if Volkov turned Markova away, can put them back in touch (`belovaCanReconnect`); A2_Meeting_End: her message that she is staying at the White House; Witness epilogue: still invites him to dinner |
| Zaitsev | ≥ 1 | Act I: pulls the restricted card from box twelve |
| Zaitsev | ≥ 2 | Act II: lends the key to box twelve, so retrieving a filed packet adds no exposure |
| Zaitsev | ≥ 2 | Loyalist card: still nods to Volkov in the street |
| Zaitsev | any | Act II: whether he offers tea (warm / neutral / cool) |
| Markova | ≥ 2 (`warm`) | A2_Meeting: has already made up her mind about him; A2_Meeting_End and A3_Call_Markova: promises to keep his name out. Act III: protects her source, so disclosure adds no exposure. Witness epilogue: never prints his name; rings to ask how he is |
| Markova | 1 | A3_Call_Markova: "I will do what I can about your name". Witness epilogue: sends a copy of the issue with a note |
| Markova | ≤ 0 | A2_Meeting: looks at him like an unsigned document; makes no promise. Witness epilogue: thanks Irina, not him; does not call again |
| All | any | Notebook "People" lines, from Act I on (`setup.peopleNotes`, texts in `data/relations.js`); Markova reconnected through Belova is described as listening "for Irina's sake" only while her own trust is 0 or below |

## 3. Exposure (`$exposure`; Scapegoat at `setup.EXPOSURE_THRESHOLD = 5`)

Raised by: lying to Rudin or asking him about the packet (+1, Prologue); asking on what legal basis (+1); telling Belova (+1); agreeing to meet Markova (+1); typing a carbon copy (+1); opening the briefcase for Markova on the boulevard (+1); signing for the restricted card (+1); taking a filed packet back out without Zaitsev's key (+1); handing Rudin a carbon copy (+1); keeping the packet and walking past the policeman (+1); disclosing without Markova's protection (+1); Rudin naming the defiant (+1); a reform question to a hostile Rudin (+1).
Lowered by: Rudin's protection of the obedient (−1, not below 0).
Read only at A3_Exit, by `setup.resolveEnding`, the same way on every route.

## 4. Document access: Packet 7/С (Act I)

Four ways in, so that no player is locked out (`setup.packetAccess`):

1. Registry terminal search for `7/С` with both clues marked (packet number and 14.08.91 registration date).
2. Zaitsev pulls the card (trust ≥ 1).
3. Rudin signs the request (trust ≥ 2).
4. Volkov signs for the card under his own name: always available, +1 exposure.

Before Phase 4, a player who had not marked both clues and was not trusted by Zaitsev could only loop between the desk and a terminal answering "access restricted". The path simulation confirmed the loop (456 states with no way to an ending) and confirms it is gone.

No other record was restricted further. Other documents need no clues: the draft telegram (Act I) and the intercept (Act II) arrive in the tray. After the Act I decision the terminal no longer re-issues the packet.

## 5. Ending resolution (unchanged from Phase 3)

Final decision → ending, if the documents match it (`setup.endingProblem`): kept → Survivor; disclosed (needs Markova) → Witness; destroyed or surrendered → Loyalist; exposure ≥ 5 overrides all three → Scapegoat. Invalid states go to `Ending_Unresolved`. Alignment and trust change only the circumstances, the opportunities and exposure.

Circumstance keys for the ending texts:
- `setup.loyalistCircumstances`: handedPersonally / surrenderedEarly / shreddedHimself, rudinProtected, rudinVouches / rudinDistrusts, reportedBelova, zaitsevAlly, copyExisted, leaning-*.
- `setup.witnessCircumstances` (used by Epilogue_Witness, §7): originalGiven / copyGiven, viaBelova, markovaTrusts / markovaWilling / markovaWary, arrangedEarly, askedWhoWrote, belovaCorroborates, sourceProtected, showedEarly, registerGiven, promiseBroken, motive-(reform | loyalty | survival | silent | unasked), sergeiWaiting.

## 6. Story flags

All flags are listed with a one-line description in `setup.FLAGS` (`endings.js`); a test rejects any flag not listed there.

**Now read in gameplay (Phase 4):** `liedToRudin` and `askedRudin` (Rudin remembers them at the Act I briefing; a lie is recalled in Act III if Volkov holds the packet); `toldBelova` (Markova mentions it in A1 and A2; Witness epilogue corroboration); `pressArranged` (A3_Call_Markova; Witness circumstances); `promisedZaitsev`, `aideContact`, `signedForPacket` and `askedWhoWrote` are also read by the Witness route; `markovaRefused` (Notebook; Belova's reconnection).

**Reserved for coming phases:**

| Flag | Intended use |
|---|---|
| `aideRefused` | Survivor variants and Scapegoat: Sergei's people remember who hung up |
| `rudinSigned` | Loyalist/Scapegoat: Rudin knows Volkov read the packet on his signature |
| `signedForPacket` | Scapegoat: Volkov's name is in the restricted register the investigators read |
| `rudinNamedYou` | Scapegoat: Rudin's notebook is the list the policeman holds |
| `promisedZaitsev` | Survivor epilogue (used); Scapegoat: whether Zaitsev is dragged in |
| `toldRudin` | Loyalist: Rudin's account of a loyal subordinate |
| `serviceGate`, `handedPersonally` | Circumstances of the Survivor and Loyalist texts |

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
