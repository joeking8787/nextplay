# Design

Visual references: `design/` (exports of the 21 screens on the "Next Play app screens" design canvas). The current look is `design/dark-redesign/`; the older exports show layout only. Screens 22-25 (Five Stones, added 22 Dec 2026) and the Today's play card are specified here only; follow the same visual language. The **SMILE AT THE GIANT** screen is the template for every Inspire day. Where a screen and this doc disagree, follow `SPEC.md`, then this doc, then the picture.

## Tokens (`src/styles/tokens.css`)

Permanent dark mode (22 Dec 2026, M8). There is no light theme, no theme switch and no `prefers-color-scheme` branch. Contrast is measured on `--np-surface-1` unless noted.

| Token | Value | Use |
| --- | --- | --- |
| `--np-bg` | #0A0F16 | App background, `theme-color`, manifest colours |
| `--np-surface-1` | #111923 | Cards, tab bar |
| `--np-surface-2` | #172230 | Inputs, chips and rows inside cards |
| `--np-surface-3` | #1E2C3D | Sheets, Reset pill, pressed state |
| `--np-night` | #070B12 | Calm screens: SOS, Reset rep, Drill |
| `--np-border` | #26364A | Dividers and card outlines (decoration only) |
| `--np-border-strong` | #56708C | Control edges: inputs, chips, empty slots (3.45:1) |
| `--np-text` | #EEF4FA | Body and titles (15.97:1) |
| `--np-text-2` | #A8B8C9 | Secondary text (8.73:1) |
| `--np-text-3` | #8A9CB0 | Meta, 12 px or larger (6.29:1) |
| `--np-accent` | #5CC8FF | Primary actions, links, selected, labels (9.40:1) |
| `--np-accent-pressed` | #38B2F0 | Pressed primary button |
| `--np-on-accent` | #04121D | Text on accent (10.06:1) |
| `--np-accent-soft` | #0F2D42 | Selected chip fill, soft cards (accent on it 7.57:1) |
| `--np-success` | #5ED3A6 | Done, kept, one of his stones |
| `--np-warm` | #FFB86B | Milestones, Huddle and car-ride labels |
| `--np-image-text`, `--np-image-text-2` | #FFFFFF, #CFDCE8 | Text on a scene, always over a gradient |
| `--np-scrim`, `--np-scrim-strong` | gradients | The dark fade under text on a scene |

Type: **Inter** 400/500/600/700 for UI (`--np-font-ui`), **Barlow Condensed** 700 for titles and counters (`--np-font-display`), **Source Serif 4** 400, 400 italic and 600 for Scripture, truths and the Huddle question (`--np-font-scripture`). All bundled, no font CDN. Sizes are rem (`--np-size-*`: display 38 and 28, title 20, headline 17, body 16, callout 15, footnote 13, label 12, scripture 22) and follow the iPhone text size. 12 px is the smallest text anywhere. Spacing is a 4 px grid (`--np-space-*`), 20 px at the sides. Radii: `--np-radius-sm/md/lg/xl/pill` (10, 14, 20, 28, pill). Shadows: `--np-shadow-1/2`.

No red anywhere, including errors. The breath ring runs a 10 s cycle and stops under `prefers-reduced-motion` (the step words still change), and so do image and card transitions. Touch targets at least 44 px (`--np-tap`). Phone reference: 390 × 844.

## Scenes (`public/scenes/*.webp`)

Twelve local images, precached so they work offline. Which scene goes where, its `alt` text and its `object-position` live in `config.json` `scenes`, never in a component.

**The look (painted sunrise set, 22 Dec 2026):** supplied by the parents. Painted morning scenes: low sun, green hills, warm light, a fade to dark at the bottom. The app stays dark; the light comes from the images. Files are 1280 x 720 WebP, cropped so the sun and the subject sit in the top half, because text and its gradient cover the bottom half.

| Scene | Shows | Used on |
| --- | --- | --- |
| `chosen` | Shepherd boy and sheep | Chosen card, Days hero, Week 1 banner, Truth card |
| `giants` | Boy facing a huge mountain | Week 2 banner, Lock in battle card, play cards |
| `getup` | Runner on a hill path | Week 3 banner, default video thumbnail |
| `stones` | Five smooth stones by a lake | Stones hero, Week 4 banner, every stone screen |
| `court` | Hoop at first light | Lock in hero and Today row |
| `lake` | Someone on a jetty | Reflect hero and row, Season rest day |
| `home` | Family outside their house | Huddle hero and row, Parent setup, Settings |
| `sea` | Sailing boat | Rough day hero and row, SOS, Reset rep and Drill background |
| `road` | Road into the sunrise | Car-ride card, Welcome back, video thumbnails |
| `forest` | Boy on a sunlit forest path | Journal hero, "Big test" row |
| `leap` | Player leaping toward the hoop, no make shown | Athlete setup, Today's play step, video thumbnails |
| `summit` | Hiker above the clouds | Welcome, Done, video thumbnails |

Day-page steps without a picture of their own (question, verse, reading, answer, play) open with a 150 px **Banner**: the week's scene, or `leap` on Today's play. SOS, Reset rep and the Drill keep their scene under a heavy dark gradient.

A clip's thumbnail uses its week's scene (`scenes.weeks`), and `scenes.videoPositions` shifts the crop so neighbours differ. **Text on an image always sits on a gradient**, anchored to the bottom. A scene is decoration (`alt=""`) when it sits inside a labelled control.

## App icon

The boy with his sling, in silhouette in the light, cropped from the parents' artwork (`design/app-icon/source.jpg`). No lettering: the phone shows "Next Play" underneath. The Android maskable icon uses a wider crop so a circle mask never cuts him off. To change the crop, edit `scripts/make-icons.ts` and run `node scripts/make-icons.ts`.

## Shared components

- **Hero header:** full-bleed scene, gradient into `--np-bg`, glass back button (44 px), kicker label, 38 px title, optional one-line subtitle. Used on Lock in, Reflect, Huddle, Days, Stones, Journal, Rough day and Car-ride.
- **Image card:** radius xl, scene, `--np-scrim`, label, Scripture type. The **Chosen card** (one line from `chosenLines` and a pointer ref), the **Truth card** (our line, italic BSB excerpt with `…` where words are cut, `{ref} · BSB`) and the Battle card use it. **Keep** sits under it.
- **Verse card:** `--np-surface-1`, full BSB text in Scripture type 22 px in curly quotes, `{ref} · BSB`, Keep.
- **Video card:** 16:9 scene, centred 60 px play disc, optional length badge bottom-right, title and one line **under** the image, optional stone tag. The whole image is one button, `Play {title}, length {m:ss}`. Tapping swaps in the youtube-nocookie player in the same box; nothing is requested before that. The badge comes from `clip.durationSeconds` and is hidden when that is missing. Offline and unreviewed messages show inside the same box.
- **Thumb row:** 52 px scene thumbnail, 17 px title, 13 px context, chevron (or a lock with "Opens at 8:00 pm" when Reflect is locked). Rows for one moment group share one card.
- **Tab bar:** Today · Days · Videos · Stones · Journal. Inline stroke icon and 12 px label each; the active tab has a soft pill behind the icon, accent colour and 700 weight.
- **Reset button:** floating pill "Reset" above the tab bar on every tab. One tap → `#/sos`.
- **Stepper header (day pages):** close, kicker, "n of 6" and a segmented bar. Back and Next are fixed at the bottom.
- **Buttons:** primary = accent pill, 54 px. Secondary = transparent with a `--np-border-strong` edge. Text button = accent 600, 44 px tall, no background.
- **Labels:** Inter 12 px 700, uppercase, .08em, accent. Never Barlow Condensed.
- **Chips:** 44 px pill on `--np-surface-2` with a `--np-border-strong` edge; selected = 2 px accent edge on `--np-accent-soft`, 600 accent text.
- **Number stepper:** 48 px round − and + buttons, number in Barlow Condensed.
- **Breath steps:** Ball it up · Blow it out · Next as plain text with the current one underlined; the ring word and the line under it always match it. Lock in and the Drill show them as three numbered rows.
- **Stone tile:** smooth-stone glyph in accent (success when it's one of his), name in Barlow Condensed, the `line` in 13 px. Optional star (44 px) before Day 7; "Draft" pill on his stones until Day 28.
- **Stone spotlight chip:** card with label `TODAY'S STONE · BRAVE`, one God's way line, chevron. Badge "One of your stones" when it is one of his.
- **Anchor row (Choose God's way):** label, the situation 600, "Instead of" in `--np-text-2` (never red, never struck through), "God's way" in accent with a check-stone glyph.
- **Today's play card:** three cards. **Say it** (catch line, then the line in Scripture type; Scripture lines in curly quotes with `{ref} · BSB`), **Thank** (one input, "I'm thankful for…", max 60 characters, saved only if typed), **Do it** (the action with a basketball glyph). No checkbox: he does it off the screen.

## The dark redesign, screen by screen (M8)

This section wins over the older layout notes below where they differ. Copy and behaviour come from `SPEC.md` and `content/`. Mockups: `design/dark-redesign/screens/`.

1. **Today (`#/`):** date, "Hey [Name]" title and a 44 px gear (top right) that opens Settings behind the PIN, replacing the "Settings (parents)" link. Chosen image card (`chosen`). "Today" heading with "Day 1 of 28" and the 28 small progress dots (no streak). On an Inspired by Others day the Inspire moment is a **video card** linking to the day page; on a Hear God Speak day it's an image card with the day title. Below: the day's moment rows (Lock in, Reflect, Huddle) as thumb rows in one group card, totals (Days done, Giants faced) as two stat tiles, then Rough day and Big test thumb rows. Floating Reset button. Season mode Today uses the same parts.
2. **Day page (`#/day/:n`):** a stepper with a 6-segment progress bar and "n of 6": Watch (video card, story) → Question (two answers; after a pick, one line of feedback: `copy.questionYes` or `copy.questionOther`, no red, no score) → Truth (image card, Keep card) → Today's play (Say it, Thank input, Do it with a basketball glyph, not a radio-like target) → Reset rep → Done. Back and Next are fixed at the bottom. Keep the Stone moment step between the day page and the reset rep on stone days, and keep every existing route: the stepper may live inside the day page, but `#/day/:n/stones`, `/reset` and `/done` must still open their step directly. Hear God Speak days use the same stepper with their own steps (Read it slowly, Pray card).
3. **Reset rep and SOS (`#/day/:n/reset`, `#/sos`):** `--np-night` (SOS shows the `sea` scene under a heavy gradient). Step names Ball it up · Blow it out · Next are **plain text with the active one underlined**, not boxes. The ring word and the line under it always match the current step. "Next" moves through the three steps; only after Next does "I'm good. Next play." show (the old single tap skipped the breathing). "Still rough" stays. Close button uses the glass style, never a white circle.
4. **Lock in (`#/lockin/:kind`):** `court` hero with kicker ("Before the game · 9 min"), title and the body line, with tip-off time in the subtitle (not a pill in the top bar). Step cards: controllable chips plus a "Write my own" text button, target stepper, play card row (ink title), Picture it chips and script, Battle card as an image card (`giants`), reset rep steps as readable numbered rows on the card (today they're dark text on navy and can't be read). Primary "Lock in. Go play." fixed at the bottom.
5. **Reflect (`#/reflect/:kind`):** `lake` hero. When it's still locked, show it (don't redirect to Today) with a note at the top: "Opens at 8:00 pm, two hours after tip-off." Chips for How did it go and Did you do it; "Rough one" shows a thumb row into Rough day. Reps stepper with **one** target line ("Target 3 · you logged 2. That's still a rep."). Lion & bear input with a one-line explanation. Breath prayer on an `--np-accent-soft` card, not a button.
6. **Huddle (`#/huddle`):** `home` hero, the question on a `--np-surface-1` card in Scripture type with a warm label, not a button. "We talked".
7. **Days (`#/days`):** `chosen` hero "Building your slingshot". A progress card: Day x of 28, the dots, when the next day opens (replaces "open any day"), and a legend (stone glyph = Stone day, lock = Opens later). Each week is a card with a scene banner (week title and line on it) and a **list of its days with titles** (40 px number circle, title, Story or Verse · minutes, Stone day tag, lock or chevron). This replaces the 44 px tiles with 10 px labels.
8. **Videos (`#/videos`):** week filter chips, then video cards grouped by week, each with its stone tag (stone glyph + name) when the day has one. A clip without a stone shows "Day n" in an outline pill instead of a stone-style tag.
9. **Stones (`#/stones`):** `stones` hero. My 5 stones card with five dashed `--np-border-strong` slots and the Day 7 line. "The 12 stones" as a horizontal swipe strip of stone tiles (instead of 12 tiles at once). A Drill card on the `lake` scene with one button (the duplicate "Reset now" in the card is gone; the floating Reset button covers it). Totals, My plays (ink titles), an outlined "Write my own play", Kept cards.
10. **Journal (`#/journal`):** `forest` hero with "Private · only you can read this". My Stones card with "Look ahead" until Day 7 (not "Pick my stones"). Filter chips. Empty state with "Write a line". Today's journal prompt on a soft card in Scripture type. "Back up" moves to Settings only.
11. **Rough day (`#/rough`):** `sea` hero, "No stats today". Feeling chips (not saved), One long breath row, What's still true soft card, "I'll go find Mum or Dad", "I'm OK for now", and a quiet last line: "No one around? Kids Helpline 1800 55 1800. Free, any time." as a `tel:` link (Australian helpline; put the text and number in `content/moments.json`, not the component).
12. **Car-ride card (`#/settings/car-ride`, behind the PIN):** `road` hero. "Your first words" as a stacked card (label above, quote below in Scripture type). The three steps in one card, with the two questions **inside** step 3. This week's Huddle question as a thumb row. Privacy line.

Every other screen (Welcome, setup, Welcome back, Done, Stone screens, Play card, Rest day, Drill, Settings) keeps its layout with the new tokens and components.

## The 21 screens

### 0. Install (`#/install`)
Opens by itself before Welcome when the app is first opened in a phone browser, never from the Home Screen icon or on a computer. It comes before setup because an iPhone Home Screen app has its own storage: anything set up in Safari would be left behind. `road` hero, "Put Next Play on your Home Screen". **Android with an install prompt:** one button, "Add to Home Screen", opens the phone's own dialog. **iPhone, and Android without a prompt:** numbered steps with the button to look for. **Inside another app (Instagram etc.):** "Copy link" to open in a real browser. If he already uses the app in Safari, a card explains Export and Import first. "Not now" is final: it isn't offered again on its own, but Settings keeps a row for it. Someone who set up before this screen existed sees one row on Today until they answer. All copy is `install` in `content/moments.json`.

### 1. Welcome (`#/welcome`)
First launch only (and after a reset of the app). `summit` hero, title "Welcome to Next Play", line "A few minutes a day to face giants: on court, at school, anywhere." Then the Chosen line, before any routine. "How a day goes" is a line down the page through his day: Inspire (morning) → Lock in (before) → **You play** (a break in the line, marked with a ball: phone away) → Reflect (after). A card shows the one reset, "Ball it up · Blow it out · Next", and how to do it. Last, the privacy line. Primary "Get started" stays at the bottom of the screen. All copy is `welcome` in `content/moments.json`.

### 2. Parent setup (`#/setup/parent`)
"Step 1 of 2 · for parents", title "SET THE SEASON". Fields: Parent PIN (locks Settings only), Practices each week and Games each week (add as many as needed; each has a day, an optional time and remove). Primary "Save and hand over"; secondary "Use the defaults". The season dates are in Settings.

### 3. Athlete setup (`#/setup/athlete`)
"Step 2 of 2 · for you", title "THIS ONE'S YOURS". "What should the app call you?" text field; "When do you want your Inspire moment?" chips (6:45 am, 7:15 am, After school) with the note "The app can't send reminders. Set an iPhone Shortcut to open Next Play at this time." Card "YOUR JOURNAL IS PRIVATE: Only you can read what you write here. Mum and Dad can change dates, nothing else." Primary "Let's go".

### 4. Welcome back (shown once on Today after 3+ days away)
Title "WELCOME BACK. NEXT PLAY.", "Nothing to catch up on. Your book is open at Day 19, or pick any day you like." That day's card. Footer "All 28 days are in Days whenever you want them." Primary "Let's go". No count of days missed.

### 5. Today, before the season (`#/`)
Date ("Thursday 18 Feb"), greeting with his chosen name. Chosen card. If he read a day yesterday, the first open of the day: **Yesterday's play** card (secondary, radius 18): "Yesterday's play: did you do it?", yesterday's Do it line, two chips **Did it** · **Not yet** (Not yet → "That's OK. Today's a new one."); then it closes for the day. **Today** (only when there is a habit to show): on training days from `preseasonStart`, Lock in and Reflect. **Your book**: "n of 28 done", a 28-stone count, the next unread day and a "Pick any day" button. Totals row: days done · giants faced. "Rough day? There's a routine for that." link. Reset now button. Tab bar.

### 6. Inspired by Others day (`#/day/:n`, Template A)

| # | Element | Spec |
| --- | --- | --- |
| 1 | Top bar | Back button (44 px circle) left. Right: pill `Needs internet` (`--np-surface-2`/`--np-accent`, 12 px 600), only when offline or the clip isn't reviewed ("Clip coming soon") |
| 2 | Kicker | `INSPIRED BY OTHERS · DAY 21 · 3 MIN` 13 px, 600, letter-spacing .08em, uppercase, `--np-text-2` |
| 3 | Title | Barlow Condensed 40 px, line-height 1, `--np-text` |
| 4 | Video tile | 16:9, radius 22, `--np-night` with two faint court-line shapes (`#16385A`), centred 64 px `--np-accent` play circle with a 10 px glow ring; bottom-left label `YouTube · tap to play` |
| 5 | Clip title + story | Title 17 px 700; story 14 px/1.45 `--np-text-2` |
| 6 | Question card | Card, radius 18: prompt 15 px 600; two option buttons (44 px, radius 12); selected = 2 px `--np-accent` border on `--np-surface-2` |
| 7 | Truth card | See Shared components: our line, BSB excerpt, `ref · BSB`, Keep card |
| 8 | Stone spotlight | See Shared components. Not on Day 1 |
| 9 | Today's play | See Shared components: Say it · Thank · Do it |
| 10 | Buttons | Two equal columns at the bottom: `Write a line` (secondary, 54 px) · `Next play` (`--np-accent`) → stone moment on Days 1, 7, 14, 21, 24, 28, else Reset rep |

Day 15 example: truth "You can smile at a miss because your worth was never on the line. You're chosen." + "…the joy of the LORD is your strength." + "Nehemiah 8:10 · BSB".

### 7. Hear God Speak day (`#/day/:n`, Template B; also Season rest days at `#/rest/:date`)

| # | Element | Spec |
| --- | --- | --- |
| 1 | Top bar | Back button only |
| 2 | Kicker | `HEAR GOD SPEAK · DAY 20 · 2 MIN` (devotion days: `HEAR GOD SPEAK · DEVOTION · DAY 13 · 4 MIN`; rest days: `HEAR GOD SPEAK · SEASON · 2 MIN`) |
| 3 | Title | Barlow Condensed 40 px |
| 4 | Verse card | Full BSB text, `ref · BSB`, Keep card. If text is ever empty: "Open your Bible to 2 Timothy 1:7" |
| 5 | In plain words | 15 px/1.45 `--np-text-2`, prefixed "In plain words:" in 700 `--np-text` |
| 6 | Prompt | 17 px 700 |
| 7 | Quick taps | Three full-width option buttons (44 px), single select |
| 8 | Text box | Label "Or say it in your own words", input 46 px, radius 14, `--np-border-strong` border |
| 9 | Truth card (optional) | Days 12, 13, 18, 19, 25, 28: a truth card (Shared components) under the plain words (on devotion days, under the reading) |
| 9a | Read it slowly (devotion days 13, 19, 25) | Section label `READ IT SLOWLY` 12 px 700 `--np-text-2`; each `reading` paragraph 16 px/1.55 `--np-text`, 14 px apart, max width 34em. Sits between In plain words and the truth card. No collapse, no "read more" |
| 9b | Pray card (devotion days) | After the quick taps and text box: card, radius 18, label `PRAY` 12 px 700 `--np-text-2`, the `prayer` text 16 px/1.5 italic. No button; the prayer is read, not ticked |
| 10 | Stone spotlight | When `stoneId` is set |
| 11 | Today's play | Say it · Thank · Do it |
| 12 | Buttons | `Save` (secondary) · `Next play` (`--np-accent`) → stone moment if any, else Reset rep. Saving shows "Saved. Only you can see this." |

### 8. Reset rep (`#/day/:n/reset`)
Night mode. Kicker "Day 19 · last step", title "BALL · BLOW · NEXT", "One reset rep · about 30 seconds". Three numbered steps with the chip text from `config.resetCue`. Breath ring cycling BALL IT UP (2 s, grows) → BLOW IT OUT SLOW (4 s, shrinks) → NEXT (1 s). Court · Desk (silent) chips swap the chip text and the "Picture it" line (`config.resetCue.contexts`), with one rotating process cue and a closed "Why this works" note below. Primary "Next" → Done. Finishing adds 1 to Resets.

### 9. Done (`#/day/:n/done`)
"Day 19 of 28", title "TODAY'S REP DONE" with a sage tick; a small "Today's play" card repeating the Do it line; the week's stones goal in 13 px `--np-text-2`; totals (days done · giants faced); "That's today's rep. You're chosen, whatever happens at training." "UP NEXT" card when a Lock in is due today. Primary "Back to Today". `--np-warm` graphic on Days 7, 14, 21, 28 only.

### 10. Lock in (`#/lockin/:kind`)
Close button and context pill ("Training at 5:30 pm" / "Tip-off in 52 min"). Kicker `LOCK IN · BEFORE TRAINING · 3 MIN`, title `LOCK IN`. Numbered step cards: 1 My Job / Not My Job (process anchor; chips from `moments.controllables`, one selected, "+ My own"; muted "Not my job" line) · optional "Take a stone" (his five as chips, only once he has stones; choosing one shows its God's way line, nothing logged) · 2 Goliath-rep target (stepper 1–5) · 3 My play card (name + I SAY line, tap opens, "Swap") · game only: 4 Imagery (three scenes, 2 min timer) and 5 "The battle is the LORD's." card with `1 Samuel 17:47 · BSB` · last: One reset rep (30 s). Body line "Heart pumping? That's your body getting ready. Use it." Primary "Lock in. Go play." Test Lock in uses the test controllables and the Stuck Question card, with no target.

### 11. Play card: Goliath (`#/stones/play/:id`)
Large card: "GOLIATH PLAY 01"; IF / I SAY / I DO blocks; the card's own truth paragraph and the pointer ref `1 Samuel 17:34–47` (no quote). Buttons: "My voice" (edit his own wording, saved on device), "Rehearse 60s", "+1 Goliath rep" (adds to Giants faced and Goliath reps).

### 12. Reflect (`#/reflect/:kind`)
Close button, kicker `REFLECT · AFTER TRAINING · 2 MIN`, title `WHAT I CONTROLLED`. How did it go? Good · OK · Rough one (Rough one → `#/rough`, nothing else saved). "My controllable: Goliath reps. Did I do it?" Yes · Some · Not today. Goliath reps stepper with "Target 3" beside it and the target line from `moments.reflect.targetLine` (never "missed"). 2-minute stop: three optional lines (controlled well, free data, one truth). Breath prayer card: "Breathe in: *I am chosen.* Breathe out: *The battle is yours.*" Primary "Done. Next play."

### 13. Today, Season mode (`#/`)
"Season mode · Sun 7 Mar · 5:10 pm", greeting "Game day, [name]". Chosen card (kept card first, with "your kept card" under the ref). Lock in card (done state shows controllable and target). Reflect card, locked until tip-off + 2 h. Huddle card on Sunday evening ("TONIGHT · SUNDAY HUDDLE · One question for the family, face to face"). The Your book section follows, as before the season. Totals: Giants faced · Goliath reps. Rough day link, Reset now, tab bar. Rest days show a Hear God Speak card instead. On the first rest day of each month, an optional white "Stone check: still the right five?" card (→ screen 25) shows above it until he opens it or the day ends.

### 14. Days (`#/days`)
"DAYS · Building your slingshot · 19 of 28 done · any order". Legend "Story = Inspired by Others · Verse = Hear God Speak". Four week sections (title, big idea and stones goal in 13 px `--np-text-2`), 7 tiles each, with a small stone dot on tiles 1, 7, 14, 21, 24 and 28 (stone moments): number and type; read days filled; the next one marked "Up next". Nothing is locked.

### 15. Stones (`#/stones`)
"MY STONES · David picked five smooth stones. These are yours." First section **My 5 Stones**: his stones as stone tiles (tap → screen 23) and a "Change" link (→ screen 24). Before he has any: "Pick them in Journal any time, or on Day 7 of the book" with a "Look at the stones" link to the catalogue. Then the banner "EVERY PLAY STARTS WITH BALL · BLOW · NEXT" with "Drill" and "Reset now". Lifetime totals: Giants faced · Goliath reps · Resets. "My plays": Goliath, Next shot, Stuck question (name, subtitle, reps) and his own; "+ Write my own play". "Kept cards" grid (ref · BSB and the excerpt, or "My words" and his wording).

### 16. Journal (`#/journal`)
"JOURNAL · Private. Only you can read this." "Back up" link (to Settings export, PIN). First card **My Stones**: his five names in a row of small stone tiles, "Draft" pill until Day 28, **Edit** (→ screen 24). Filters: All · Lion & bear · Kept cards · Stones. Thanks, yesterday's plays and stone changes appear as entries ("Thankful for: my coach", "Did yesterday's play", "Draft stones: Brave, Thankful…"). Entries newest first: date, source (Day 19 · Write a line / Reflect after training / Hear God Speak), text, Lion & bear tag.

### 17. Settings (`#/settings`, parent PIN)
"PARENT · PIN UNLOCKED", title "SETTINGS". Season: Pre-season training, First grading game, Practices each week, Games each week, Usual tip-off. For parents: Car-ride card, Sunday Huddle question. Export, Import, Reset app (double confirm). **About** (version and the BSB attribution from `config.scripture.attribution`). Footer "Settings can't open his journal or moods. By design." and "Bible text: Berean Standard Bible (BSB), public domain."

### 18. SOS reset (`#/sos`)
Night mode, nothing else on screen. "RESET" kicker, three step chips Ball it up · Blow it out · Next (current one highlighted), large breath ring with "BLOW IT OUT SLOW", line "Let go of your shorts. Blow it out slow. Hands open. You're OK." "Nothing here is saved." Buttons "I'm good. Next play." (back) and "Still rough" (→ `#/rough`). Loops while open. Logs nothing.

### 19. Rough day (`#/rough`)
"Tough one. No stats today. Just three small things." 1 · Name it (not saved): feeling chips. 2 · One long breath: card with a small ring, opens SOS for one breath. 3 · What's still true: `--np-surface-2` card with a truth line from `moments.roughDay.truthCards`, and `ref · BSB` (for example "John 21:15–17 · BSB"). Primary "I'll go find Mum or Dad" with "This doesn't send anything. It's a reminder to talk." Secondary "I'm OK for now". No numbers anywhere.

### 20. Parent car-ride card (`#/settings/car-ride`)
"FOR PARENTS · After the game", title "THE CAR RIDE HOME". "YOUR FIRST WORDS: 'I love watching you play.'" Three numbered steps and two question chips from `moments.carRide`. This week's Huddle question. Footer "By design you can't see his journal, moods or whether he did a routine. He shares what he chooses."

### 21. Sunday Huddle (`#/huddle`)
Night mode. "Sunday evening", title "SUNDAY HUDDLE · ONE QUESTION. PHONES DOWN." Card "THIS WEEK" with the question. Three rules: Everyone answers, parents too · Just listen. No fixing, no game review · Answer it out loud, face to face. "Nothing you say is saved in the app." Primary "We talked" (closes it for the week); secondary "Not tonight".

### 22. Stones intro (`#/day/1/stones`)
Kicker `DAY 1 · YOUR STONES`, title "YOUR FIVE STONES". The four `stones.intro.lines`, with the pointer `1 Samuel 17:40` under the first. The anchor truth card (Hebrews 6:19). Then "Look through them" and the 12 stone tiles in a two-column grid, each with a star (saved to `starredStones`). Tap a tile → screen 23. Under the grid, the rock truth card (Matthew 7:24-25). Primary "Got it" → Reset rep.

### 23. Stone detail (`#/stones/stone/:id`)
Back button. Stone graphic, name in Barlow Condensed 40 px, the `line` 17 px 600. Truth card (our words, BSB excerpt, `ref · BSB`, Keep card). "DAVID" card (`--np-surface-2`): the David line and its pointer ref (no quotes). "CHOOSE GOD'S WAY": the four anchor rows in order feelings, circumstances, failing, others. Footer line "Stones anchor you. They don't score you." Button: before he has five, "Add to my stones" (→ screen 24 with it selected); if it's his, "One of your stones" badge and "Change my stones". His own stones show their God's way line instead of anchors and the label "My own stone".

### 24. My Stones editor (`#/journal/stones`; Day 7 and stone moments open it in place)
Kicker `MY STONES` (Day 7: `DAY 7 · PICK YOUR DRAFT STONES`). Lines from `stones.moments.pick`. Five slots across the top (filled stone graphics with names; empty slots dashed `--np-border-strong`). Below, the catalogue as a list of stone tiles, starred first, each with a select toggle (44 px); selecting a sixth asks him to swap one out. "+ My own stone" opens a sheet with Name (max 24) and God's way (max 120) and the two hints. Primary "Save my draft stones" (or "Save" after Day 7), disabled with zero selected. On save: "Your draft stones are in your bag. Change them any time in Journal." Day 24 mode adds "Tap the one you'll need most" (one slot gets a sage ring = `focus`).

### 25. Stone check (`#/day/:n/stones` on Days 14 and 21; Season monthly card)
Kicker `DAY 14 · STONE CHECK`, title "STONE CHECK". His five as tiles. The prompt from `stones.moments.check14` / `check21` with his five as single-select chips (optional; not saved, it's a moment to think). Two buttons: "Keep my stones" (primary → Reset rep) · "Change a stone" (→ screen 24, then back to Reset rep). Day 28 (`carry`) uses the same layout with title "CARRY YOUR STONES", the carry lines and one button "Carry them"; the Draft pills disappear after it.

### 26. Videos (`#/videos`)
Title "VIDEOS", Chosen card, one muted line, then every clip in `phase1.json` under its week title. Each card: a 128 px court thumbnail with a play circle beside the virtue pill and clip title (one tap target); the day's `story` as the caption; then "HUMBLE: I don't need to show off…", the virtue and its line. The virtue is the day's stone; a clip day with no stone (Day 1) has its own `virtue`. Tapping swaps the row for the 16:9 player with a **Close** button; only one plays at a time. All clips play any day, even when the day is locked. No watched marks, counts or YouTube thumbnails. Offline: captions stay, play circles go, and the muted line shows the offline copy. Unreviewed: "Clip coming soon."

## Copy tone (keep)

Short sentences, second person, concrete. Basketball words, no poster slogans. Never "missed", "streak", "failed" or "you should have". Never link faith to the score.
