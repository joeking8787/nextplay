# Design

Visual references: `design/` (exports of the 21 screens on the "Next Play app screens" design canvas). Screens 22-25 (Five Stones, added 22 Dec 2026) and the Today's play card are specified here only; follow the same visual language. The **SMILE AT THE GIANT** screen is the template for every Inspire day. Where a screen and this doc disagree, follow `SPEC.md`, then this doc, then the picture.

## Tokens (`src/styles/tokens.css`)

| Token | Hex | Use |
| --- | --- | --- |
| `--bg` | #F0F8FF | App background (day) |
| `--surface` | #E0F2FE | Tinted cards, chips, inputs |
| `--card` | #FFFFFF | White cards |
| `--line` | #BAE6FD | Borders on chips and inputs |
| `--sky-300` | #7DD3FC | Ring glow, decoration (never text on light) |
| `--sky-500` | #0EA5E9 | Breathing ring, progress, icons (never text) |
| `--primary` | #0369A1 | Buttons (white text), selected states, links, truth cards |
| `--primary-ink` | #075985 | Text on `--surface` pills |
| `--ink` | #0C2A3F | Body text and headings |
| `--muted` | #475569 | Secondary text |
| `--muted-2` | #334155 | Secondary text on tinted cards |
| `--sage` | #3F8F78 | Done ticks, "today's rep done", "Did it" |
| `--celebrate` | #F59E0B | Milestones only (Day 7, 14, 21, 28), as graphics |
| `--night-bg` | #0B1F33 | Night mode background (SOS, Huddle, Reset rep) |
| `--night-card` | #132C45 | Night cards |
| `--night-line` | #24476A | Night borders |
| `--night-text` | #E6F4FF | Night text |
| `--night-muted` | #A9C3D9 | Night secondary text |
| `--night-accent` | #7DD3FC | Night buttons and ring |

Type: **Inter** 400/500/600/700 for UI; **Barlow Condensed** 700 for titles, counters and card names. Radii: cards 18–22 px, buttons 16 px, chips 12 px, pills 99 px. Spacing: 20–22 px side padding, 10–16 px vertical gaps. No red anywhere, including errors. Motion: 300–600 ms easing; the breath ring animates scale over a 10 s cycle and stops under `prefers-reduced-motion` (show the step words instead). Touch targets at least 44 px. Phone reference: 390 × 844.

## Shared components

- **Chosen card:** white card, small "Chosen" label, one line from `moments.json` `chosenLines`, refs 12 px `--muted` (pointer only, no quote marks).
- **Moment card (Today):** one per moment. Inspire = `--primary` card with kicker "INSPIRE · DAY 19 OF 28", title in Barlow Condensed, type and minutes. Lock in and Reflect = white cards with title, context ("Before training at 5:30 pm · 3 min", "After training · 2 min") and a chevron. Done = sage tick and "done". Locked Reflect = muted, "Opens at 6:00 pm, 2 hours after tip-off".
- **Verse card:** white, radius 22. Full BSB text 20–21 px/1.4 600 `--ink` in curly quotes; then `{ref} · BSB` 13 px `--muted` and a **Keep card** button (star icon, "Keep" / "Kept").
- **Truth card:** `--primary` background, our own line in white 15 px 500; then the BSB excerpt in italics 13 px `--surface` with `…` where words are cut; then `{ref} · BSB` 12 px `--line`; star **Keep card** button (44 px) at the right.
- **Reset now button:** fixed at the bottom of Today above the tab bar, full width, `--night-bg` with `--night-accent` text "Reset now" and "Ball · Blow · Next". One tap → `#/sos`.
- **Tab bar:** Today · Days · Videos · Stones · Journal (white, 1 px `--surface` top border, 11 px labels).
- **Chips:** 44 px, `--line` border, white; selected = 2 px `--primary` border on `--surface`, 600 `--primary` text.
- **Stepper:** − number + with 44 px buttons, number in Barlow Condensed 40 px.
- **Stone tile:** white card, radius 18, min 44 px tall: a small smooth-stone graphic in `--sky-300` (sage when it's one of his), stone name in Barlow Condensed 22 px, the `line` in 13 px `--muted-2`. Optional star (44 px) top right before Day 7; "Draft" pill on his stones until Day 28.
- **Stone spotlight chip:** full-width `--surface` card, radius 16: kicker `TODAY'S STONE · BRAVE` 12 px 600 `--primary-ink`, then one God's way line 14 px `--ink`, chevron right. Badge "One of your stones" (`--sage` text) when it is one of his.
- **Anchor row (Choose God's way):** label (e.g. "When I mess up") 12 px 600 uppercase `--muted`; the situation 15 px 600 `--ink`; "Instead of" line 14 px `--muted` (never red, never struck through); "God's way" line 15 px 600 `--primary` with a small check-stone icon.
- **Today's play card:** white card, radius 22, kicker `TODAY'S PLAY`. Three rows: **Say it** (the catch line in 13 px `--muted`, then the line 18 px 600 `--ink`; Scripture lines in curly quotes with `{ref} · BSB` 12 px `--muted`), **Thank** (one 46 px input, placeholder "I'm thankful for…", max 60 characters, saved only if typed), **Do it** (the action 16 px 600 `--ink` with a small target icon). No checkbox: he does it off the screen.

## The 21 screens

### 1. Welcome (`#/welcome`)
Barlow Condensed "Welcome to NEXT PLAY", line "A few minutes a day to face giants: on court, at school, anywhere." Four rows with icons: Worth before work · One reset (Ball it up · Blow it out · Next) · Inspire · Lock in · Reflect · Private (everything stays on this phone). Primary "Get started"; text link "Skip parent setup and use defaults".

### 2. Parent setup (`#/setup/parent`)
"Step 1 of 2 · for parents", title "SET THE SEASON". Fields: Parent PIN (locks Settings only), Day 1 of 28 (Phase 1 starts), Pre-season training (Lock in starts), First grading game (Season mode starts), Training days (7 weekday chips, pick 3), Game day (7 chips, pick 1). Primary "Save and hand over"; secondary "Use the defaults".

### 3. Athlete setup (`#/setup/athlete`)
"Step 2 of 2 · for you", title "THIS ONE'S YOURS". "What should the app call you?" text field; "When do you want your Inspire moment?" chips (6:45 am, 7:15 am, After school) with the note "The app can't send reminders. Set an iPhone Shortcut to open Next Play at this time." Card "YOUR JOURNAL IS PRIVATE: Only you can read what you write here. Mum and Dad can change dates, nothing else." Primary "Let's go".

### 4. Welcome back (shown once on Today after 3+ days away)
Title "WELCOME BACK. NEXT PLAY.", "Nothing to catch up on. Today is Day 19, and it starts right here." Today's Inspire card. Footer "The days you were away are still in Days whenever you want them." Primary "Let's go". No count of days missed.

### 5. Today, Phase 1 (`#/`)
Date and week ("Thursday 18 Feb · Week 3: Get back up"), greeting with his chosen name. Chosen card. From Day 2, the first open of the day: **Yesterday's play** card (white, radius 18): "Yesterday's play: did you do it?", yesterday's Do it line, two chips **Did it** · **Not yet** (Not yet → "That's OK. Today's a new one."); then it closes for the day. Inspire card. On training days from `preseasonStart`: Lock in card and Reflect card. Totals row: days done · giants faced. "Rough day? There's a routine for that." link. Reset now button. Tab bar. 28-stone progress lives in Days and Done; Today shows the totals row.

### 6. Inspired by Others day (`#/day/:n`, Template A)

| # | Element | Spec |
| --- | --- | --- |
| 1 | Top bar | Back button (44 px circle, white) left. Right: pill `Needs internet` (`--surface`/`--primary-ink`, 12 px 600), only when offline or the clip isn't reviewed ("Clip coming soon") |
| 2 | Kicker | `INSPIRED BY OTHERS · DAY 21 · 3 MIN` 13 px, 600, letter-spacing .08em, uppercase, `--muted` |
| 3 | Title | Barlow Condensed 40 px, line-height 1, `--ink` |
| 4 | Video tile | 16:9, radius 22, `--night-bg` with two faint court-line shapes (`#16385A`), centred 64 px `--night-accent` play circle with a 10 px glow ring; bottom-left label `YouTube · tap to play` |
| 5 | Clip title + story | Title 17 px 700; story 14 px/1.45 `--muted-2` |
| 6 | Question card | White card, radius 18: prompt 15 px 600; two option buttons (44 px, radius 12); selected = 2 px `--primary` border on `--surface` |
| 7 | Truth card | See Shared components: our line, BSB excerpt, `ref · BSB`, Keep card |
| 8 | Stone spotlight | See Shared components. Not on Day 1 |
| 9 | Today's play | See Shared components: Say it · Thank · Do it |
| 10 | Buttons | Two equal columns at the bottom: `Write a line` (white, 54 px) · `Next play` (`--primary`) → stone moment on Days 1, 7, 14, 21, 24, 28, else Reset rep |

Day 15 example: truth "You can smile at a miss because your worth was never on the line. You're chosen." + "…the joy of the LORD is your strength." + "Nehemiah 8:10 · BSB".

### 7. Hear God Speak day (`#/day/:n`, Template B; also Season rest days at `#/rest/:date`)

| # | Element | Spec |
| --- | --- | --- |
| 1 | Top bar | Back button only |
| 2 | Kicker | `HEAR GOD SPEAK · DAY 20 · 2 MIN` (devotion days: `HEAR GOD SPEAK · DEVOTION · DAY 13 · 4 MIN`; rest days: `HEAR GOD SPEAK · SEASON · 2 MIN`) |
| 3 | Title | Barlow Condensed 40 px |
| 4 | Verse card | Full BSB text, `ref · BSB`, Keep card. If text is ever empty: "Open your Bible to 2 Timothy 1:7" |
| 5 | In plain words | 15 px/1.45 `--muted-2`, prefixed "In plain words:" in 700 `--ink` |
| 6 | Prompt | 17 px 700 |
| 7 | Quick taps | Three full-width option buttons (44 px), single select |
| 8 | Text box | Label "Or say it in your own words", input 46 px, radius 14, `--line` border |
| 9 | Truth card (optional) | Days 12, 13, 18, 19, 25, 28: a truth card (Shared components) under the plain words (on devotion days, under the reading) |
| 9a | Read it slowly (devotion days 13, 19, 25) | Section label `READ IT SLOWLY` 12 px 700 `--muted`; each `reading` paragraph 16 px/1.55 `--ink`, 14 px apart, max width 34em. Sits between In plain words and the truth card. No collapse, no "read more" |
| 9b | Pray card (devotion days) | After the quick taps and text box: white card, radius 18, label `PRAY` 12 px 700 `--muted`, the `prayer` text 16 px/1.5 italic. No button; the prayer is read, not ticked |
| 10 | Stone spotlight | When `stoneId` is set |
| 11 | Today's play | Say it · Thank · Do it |
| 12 | Buttons | `Save` (white) · `Next play` (`--primary`) → stone moment if any, else Reset rep. Saving shows "Saved. Only you can see this." |

### 8. Reset rep (`#/day/:n/reset`)
Night mode. Kicker "Day 19 · last step", title "BALL · BLOW · NEXT", "One reset rep · about 30 seconds". Three numbered steps with the chip text from `config.resetCue`. Breath ring cycling BALL IT UP (2 s, grows) → BLOW IT OUT SLOW (4 s, shrinks) → NEXT (1 s). Practice line "Picture it: you just missed an open three…". Primary "Next" → Done. Finishing adds 1 to Resets.

### 9. Done (`#/day/:n/done`)
"Day 19 of 28", title "TODAY'S REP DONE" with a sage tick; a small "Today's play" card repeating the Do it line; the week's stones goal in 13 px `--muted`; totals (days done · giants faced); "That's today's rep. You're chosen, whatever happens at training." "UP NEXT" card when a Lock in is due today. Primary "Back to Today". `--celebrate` graphic on Days 7, 14, 21, 28 only.

### 10. Lock in (`#/lockin/:kind`)
Close button and context pill ("Training at 5:30 pm" / "Tip-off in 52 min"). Kicker `LOCK IN · BEFORE TRAINING · 3 MIN`, title `LOCK IN`. Numbered step cards: 1 Pick one controllable (chips from `moments.controllables`, one selected, "+ My own") · optional "Take a stone" (his five as chips, only once he has stones; choosing one shows its God's way line, nothing logged) · 2 Goliath-rep target (stepper 1–5) · 3 My play card (name + I SAY line, tap opens, "Swap") · game only: 4 Imagery (three scenes, 2 min timer) and 5 "The battle is the LORD's." card with `1 Samuel 17:47 · BSB` · last: One reset rep (30 s). Body line "Heart pumping? That's your body getting ready. Use it." Primary "Lock in. Go play." Test Lock in uses the test controllables and the Stuck Question card, with no target.

### 11. Play card: Goliath (`#/stones/play/:id`)
Large card: "GOLIATH PLAY 01"; IF / I SAY / I DO blocks; the card's own truth paragraph and the pointer ref `1 Samuel 17:34–47` (no quote). Buttons: "My voice" (edit his own wording, saved on device), "Rehearse 60s", "+1 Goliath rep" (adds to Giants faced and Goliath reps).

### 12. Reflect (`#/reflect/:kind`)
Close button, kicker `REFLECT · AFTER TRAINING · 2 MIN`, title `WHAT I CONTROLLED`. How did it go? Good · OK · Rough one (Rough one → `#/rough`, nothing else saved). "My controllable: Goliath reps. Did I do it?" Yes · Some · Not today. Goliath reps stepper with "Target 3" beside it and the target line from `moments.reflect.targetLine` (never "missed"). One line: my best rep (text). Breath prayer card: "Breathe in: *I am chosen.* Breathe out: *The battle is yours.*" Primary "Done. Next play."

### 13. Today, Season mode (`#/`)
"Season mode · Sun 7 Mar · 5:10 pm", greeting "Game day, [name]". Chosen card (kept card first, with "your kept card" under the ref). Lock in card (done state shows controllable and target). Reflect card, locked until tip-off + 2 h. Huddle card on Sunday evening ("TONIGHT · SUNDAY HUDDLE · One question for the family, face to face"). Totals: Giants faced · Goliath reps. Rough day link, Reset now, tab bar. Rest days show a Hear God Speak card instead. On the first rest day of each month, an optional white "Stone check: still the right five?" card (→ screen 25) shows above it until he opens it or the day ends.

### 14. Days (`#/days`)
"DAYS · Building your slingshot · Day 19 of 28 · open any day". Legend "Story = Inspired by Others · Verse = Hear God Speak". Four week sections (title, big idea and stones goal in 13 px `--muted`), 7 tiles each, with a small stone dot on tiles 1, 7, 14, 21, 24 and 28 (stone moments): number and type; opened tiles filled; today with 2 px `--primary` border; future tiles locked at 40% opacity with a lock icon. Footer "Season mode starts Sunday 28 Feb. All 28 days stay here to revisit."

### 15. Stones (`#/stones`)
"MY STONES · David picked five smooth stones. These are yours." First section **My 5 Stones**: his stones as stone tiles (tap → screen 23) and a "Change" link (→ screen 24). Before Day 7: "You'll pick your stones on Day 7" with a "Look at the stones" link to the catalogue. Then the banner "EVERY PLAY STARTS WITH BALL · BLOW · NEXT" with "Drill" and "Reset now". Lifetime totals: Giants faced · Goliath reps · Resets. "My plays": Goliath, Next shot, Stuck question (name, subtitle, reps) and his own; "+ Write my own play". "Kept cards" grid (ref · BSB and the excerpt, or "My words" and his wording).

### 16. Journal (`#/journal`)
"JOURNAL · Private. Only you can read this." "Back up" link (to Settings export, PIN). First card **My Stones**: his five names in a row of small stone tiles, "Draft" pill until Day 28, **Edit** (→ screen 24). Filters: All · Lion & bear · Kept cards · Stones. Thanks, yesterday's plays and stone changes appear as entries ("Thankful for: my coach", "Did yesterday's play", "Draft stones: Brave, Thankful…"). Entries newest first: date, source (Day 19 · Write a line / Reflect after training / Hear God Speak), text, Lion & bear tag.

### 17. Settings (`#/settings`, parent PIN)
"PARENT · PIN UNLOCKED", title "SETTINGS". Season: Day 1 of 28, Pre-season training, First grading game, Training days, Game day, Usual tip-off. For parents: Preview any day, Car-ride card, Sunday Huddle question. Export, Import, Reset app (double confirm). **About** (version and the BSB attribution from `config.scripture.attribution`). Footer "Settings can't open his journal or moods. By design." and "Bible text: Berean Standard Bible (BSB), public domain."

### 18. SOS reset (`#/sos`)
Night mode, nothing else on screen. "RESET" kicker, three step chips Ball it up · Blow it out · Next (current one highlighted), large breath ring with "BLOW IT OUT SLOW", line "Let go of your shorts. Blow it out slow. Hands open. You're OK." "Nothing here is saved." Buttons "I'm good. Next play." (back) and "Still rough" (→ `#/rough`). Loops while open. Logs nothing.

### 19. Rough day (`#/rough`)
"Tough one. No stats today. Just three small things." 1 · Name it (not saved): feeling chips. 2 · One long breath: card with a small ring, opens SOS for one breath. 3 · What's still true: `--surface` card with a truth line from `moments.roughDay.truthCards`, and `ref · BSB` (for example "John 21:15–17 · BSB"). Primary "I'll go find Mum or Dad" with "This doesn't send anything. It's a reminder to talk." Secondary "I'm OK for now". No numbers anywhere.

### 20. Parent car-ride card (`#/settings/car-ride`)
"FOR PARENTS · After the game", title "THE CAR RIDE HOME". "YOUR FIRST WORDS: 'I love watching you play.'" Three numbered steps and two question chips from `moments.carRide`. This week's Huddle question. Footer "By design you can't see his journal, moods or whether he did a routine. He shares what he chooses."

### 21. Sunday Huddle (`#/huddle`)
Night mode. "Sunday evening", title "SUNDAY HUDDLE · ONE QUESTION. PHONES DOWN." Card "THIS WEEK" with the question. Three rules: Everyone answers, parents too · Just listen. No fixing, no game review · Answer it out loud, face to face. "Nothing you say is saved in the app." Primary "We talked" (closes it for the week); secondary "Not tonight".

### 22. Stones intro (`#/day/1/stones`)
Kicker `DAY 1 · YOUR STONES`, title "YOUR FIVE STONES". The four `stones.intro.lines`, with the pointer `1 Samuel 17:40` under the first. The anchor truth card (Hebrews 6:19). Then "Look through them" and the 12 stone tiles in a two-column grid, each with a star (saved to `starredStones`). Tap a tile → screen 23. Under the grid, the rock truth card (Matthew 7:24-25). Primary "Got it" → Reset rep.

### 23. Stone detail (`#/stones/stone/:id`)
Back button. Stone graphic, name in Barlow Condensed 40 px, the `line` 17 px 600. Truth card (our words, BSB excerpt, `ref · BSB`, Keep card). "DAVID" card (`--surface`): the David line and its pointer ref (no quotes). "CHOOSE GOD'S WAY": the four anchor rows in order feelings, circumstances, failing, others. Footer line "Stones anchor you. They don't score you." Button: before he has five, "Add to my stones" (→ screen 24 with it selected); if it's his, "One of your stones" badge and "Change my stones". His own stones show their God's way line instead of anchors and the label "My own stone".

### 24. My Stones editor (`#/journal/stones`; Day 7 and stone moments open it in place)
Kicker `MY STONES` (Day 7: `DAY 7 · PICK YOUR DRAFT STONES`). Lines from `stones.moments.pick`. Five slots across the top (filled stone graphics with names; empty slots dashed `--line`). Below, the catalogue as a list of stone tiles, starred first, each with a select toggle (44 px); selecting a sixth asks him to swap one out. "+ My own stone" opens a sheet with Name (max 24) and God's way (max 120) and the two hints. Primary "Save my draft stones" (or "Save" after Day 7), disabled with zero selected. On save: "Your draft stones are in your bag. Change them any time in Journal." Day 24 mode adds "Tap the one you'll need most" (one slot gets a sage ring = `focus`).

### 25. Stone check (`#/day/:n/stones` on Days 14 and 21; Season monthly card)
Kicker `DAY 14 · STONE CHECK`, title "STONE CHECK". His five as tiles. The prompt from `stones.moments.check14` / `check21` with his five as single-select chips (optional; not saved, it's a moment to think). Two buttons: "Keep my stones" (primary → Reset rep) · "Change a stone" (→ screen 24, then back to Reset rep). Day 28 (`carry`) uses the same layout with title "CARRY YOUR STONES", the carry lines and one button "Carry them"; the Draft pills disappear after it.

### 26. Videos (`#/videos`)
Title "VIDEOS", Chosen card, one muted line, then every clip in `phase1.json` under its week title. Each white card: a 128 px court thumbnail with a play circle beside the virtue pill and clip title (one tap target); the day's `story` as the caption; then "HUMBLE: I don't need to show off…", the virtue and its line. The virtue is the day's stone; a clip day with no stone (Day 1) has its own `virtue`. Tapping swaps the row for the 16:9 player with a **Close** button; only one plays at a time. All clips play any day, even when the day is locked. No watched marks, counts or YouTube thumbnails. Offline: captions stay, play circles go, and the muted line shows the offline copy. Unreviewed: "Clip coming soon."

## Copy tone (keep)

Short sentences, second person, concrete. Basketball words, no poster slogans. Never "missed", "streak", "failed" or "you should have". Never link faith to the score.
