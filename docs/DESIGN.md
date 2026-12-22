# Design

Visual references: `design/` (exports of the 21 screens on the "Next Play app screens" design canvas). The **SMILE AT THE GIANT** screen is the template for every Inspire day. Where a screen and this doc disagree, follow `SPEC.md`, then this doc, then the picture.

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
| `--sage` | #3F8F78 | Done ticks, "stone gathered" |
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
- **Tab bar:** Today · Days · Stones · Journal (white, 1 px `--surface` top border, 11 px labels).
- **Chips:** 44 px, `--line` border, white; selected = 2 px `--primary` border on `--surface`, 600 `--primary` text.
- **Stepper:** − number + with 44 px buttons, number in Barlow Condensed 40 px.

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
Date and week ("Thursday 18 Feb · Week 3: Stones"), greeting with his chosen name. Chosen card. Inspire card. On training days from `preseasonStart`: Lock in card and Reflect card. Totals row: stones gathered · giants faced. "Rough day? There's a routine for that." link. Reset now button. Tab bar. 28-stone progress lives in Days and Done; Today shows the totals row.

### 6. Inspired by Others day (`#/day/:n`, Template A)

| # | Element | Spec |
| --- | --- | --- |
| 1 | Top bar | Back button (44 px circle, white) left. Right: pill `Needs internet` (`--surface`/`--primary-ink`, 12 px 600), only when offline or the clip isn't reviewed ("Clip coming soon") |
| 2 | Kicker | `INSPIRED BY OTHERS · DAY 19 · 3 MIN` 13 px, 600, letter-spacing .08em, uppercase, `--muted` |
| 3 | Title | Barlow Condensed 40 px, line-height 1, `--ink` |
| 4 | Video tile | YouTube thumbnail filling the tile; 16:9 (Shorts: 9:16, up to 280 px wide, centred), radius 22, `--night-bg` with two faint court-line shapes (`#16385A`), centred 64 px `--night-accent` play circle with a 10 px glow ring; bottom-left label `YouTube · tap to play` on a `--night-bg` pill |
| 5 | Clip title + story | Title 17 px 700; story 14 px/1.45 `--muted-2` |
| 6 | Question card | White card, radius 18: prompt 15 px 600; two option buttons (44 px, radius 12); selected = 2 px `--primary` border on `--surface` |
| 7 | Truth card | See Shared components: our line, BSB excerpt, `ref · BSB`, Keep card |
| 8 | Buttons | Two equal columns at the bottom: `Write a line` (white, 54 px) · `Next play` (`--primary`) → Reset rep |

Day 19 example: truth "You can smile at a miss because your worth was never on the line. You're chosen." + "…the joy of the LORD is your strength." + "Nehemiah 8:10 · BSB".

### 7. Hear God Speak day (`#/day/:n`, Template B; also Season rest days at `#/rest/:date`)

| # | Element | Spec |
| --- | --- | --- |
| 1 | Top bar | Back button only |
| 2 | Kicker | `HEAR GOD SPEAK · DAY 20 · 2 MIN` (rest days: `HEAR GOD SPEAK · SEASON · 2 MIN`) |
| 3 | Title | Barlow Condensed 40 px |
| 4 | Verse card | Full BSB text, `ref · BSB`, Keep card. If text is ever empty: "Open your Bible to 2 Timothy 1:7" |
| 5 | In plain words | 15 px/1.45 `--muted-2`, prefixed "In plain words:" in 700 `--ink` |
| 6 | Prompt | 17 px 700 |
| 7 | Quick taps | Three full-width option buttons (44 px), single select |
| 8 | Text box | Label "Or say it in your own words", input 46 px, radius 14, `--line` border |
| 9 | Buttons | `Save` (white) · `Next play` (`--primary`). Saving shows "Saved. Only you can see this." |

### 8. Reset rep (`#/day/:n/reset`)
Night mode. Kicker "Day 19 · last step", title "BALL · BLOW · NEXT", "One reset rep · about 30 seconds". Three numbered steps with the chip text from `config.resetCue`. Breath ring cycling BALL IT UP (2 s, grows) → BLOW IT OUT SLOW (4 s, shrinks) → NEXT (1 s). Practice line "Picture it: you just missed an open three…". Primary "Next" → Done. Finishing adds 1 to Resets.

### 9. Done (`#/day/:n/done`)
"Day 19 of 28", title "STONE GATHERED" with a sage stone graphic; totals (stones gathered · giants faced); "That's today's rep. You're chosen, whatever happens at training." "UP NEXT" card when a Lock in is due today. Primary "Back to Today". `--celebrate` graphic on Days 7, 14, 21, 28 only.

### 10. Lock in (`#/lockin/:kind`)
Close button and context pill ("Training at 5:30 pm" / "Tip-off in 52 min"). Kicker `LOCK IN · BEFORE TRAINING · 3 MIN`, title `LOCK IN`. Numbered step cards: 1 Pick one controllable (chips from `moments.controllables`, one selected, "+ My own") · 2 Goliath-rep target (stepper 1–5) · 3 My play card (name + I SAY line, tap opens, "Swap") · game only: 4 Imagery (three scenes, 2 min timer) and 5 "The battle is the LORD's." card with `1 Samuel 17:47 · BSB` · last: One reset rep (30 s). Body line "Heart pumping? That's your body getting ready. Use it." Primary "Lock in. Go play." Test Lock in uses the test controllables and the Stuck Question card, with no target.

### 11. Play card: Goliath (`#/stones/play/:id`)
Large card: "GOLIATH PLAY 01"; IF / I SAY / I DO blocks; the card's own truth paragraph and the pointer ref `1 Samuel 17:34–47` (no quote). Buttons: "My voice" (edit his own wording, saved on device), "Rehearse 60s", "+1 Goliath rep" (adds to Giants faced and Goliath reps).

### 12. Reflect (`#/reflect/:kind`)
Close button, kicker `REFLECT · AFTER TRAINING · 2 MIN`, title `WHAT I CONTROLLED`. How did it go? Good · OK · Rough one (Rough one → `#/rough`, nothing else saved). "My controllable: Goliath reps. Did I do it?" Yes · Some · Not today. Goliath reps stepper with "Target 3" beside it and the target line from `moments.reflect.targetLine` (never "missed"). One line: my best rep (text). Breath prayer card: "Breathe in: *I am chosen.* Breathe out: *The battle is yours.*" Primary "Done. Next play."

### 13. Today, Season mode (`#/`)
"Season mode · Sun 7 Mar · 5:10 pm", greeting "Game day, [name]". Chosen card (kept card first, with "your kept card" under the ref). Lock in card (done state shows controllable and target). Reflect card, locked until tip-off + 2 h. Huddle card on Sunday evening ("TONIGHT · SUNDAY HUDDLE · One question for the family, face to face"). Totals: Giants faced · Goliath reps. Rough day link, Reset now, tab bar. Rest days show a Hear God Speak card instead.

### 14. Days (`#/days`)
"DAYS · Building your slingshot · Day 19 of 28 · open any day". Legend "Story = Inspired by Others · Verse = Hear God Speak". Four week sections (title + big idea), 7 tiles each: number and type; opened tiles filled; today with 2 px `--primary` border; future tiles locked at 40% opacity with a lock icon. Footer "Season mode starts Sunday 28 Feb. All 28 days stay here to revisit."

### 15. Stones (`#/stones`)
"MY STONES · David picked five smooth stones. These are yours." Banner "EVERY PLAY STARTS WITH BALL · BLOW · NEXT" with "Drill" and "Reset now". Lifetime totals: Giants faced · Goliath reps · Resets. "My plays": Goliath, Next shot, Stuck question (name, subtitle, reps) and his own; "+ Write my own play". "Kept cards" grid (ref · BSB and the excerpt, or "My words" and his wording).

### 16. Journal (`#/journal`)
"JOURNAL · Private. Only you can read this." "Back up" link (to Settings export, PIN). Filters: All · Lion & bear · Kept cards. Entries newest first: date, source (Day 19 · Write a line / Reflect after training / Hear God Speak), text, Lion & bear tag.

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

## Copy tone (keep)

Short sentences, second person, concrete. Basketball words, no poster slogans. Never "missed", "streak", "failed" or "you should have". Never link faith to the score.
