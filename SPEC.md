# NEXT PLAY: Product Specification

> **Changes in this version (21 Dec 2026)**
> - The app is now **one routine engine with three moments: Inspire, Lock in and Reflect** (new section 2). Every routine is the same building blocks in a different order.
> - **Lock in** and **post-practice Reflect** move up into Phase 1. They run on the configured pre-season training days from Monday 1 February 2027, alongside the 28 days.
> - **Phase 2 Season Mode is now a real mode**, not a "Coming soon" card: training, game, rest and Sunday Huddle days are built from the same three moments.
> - **New:** SOS reset as one tap with no logging, the rough day routine (no stats), the parent car-ride card, the Sunday Huddle question, and what the app becomes after the content runs out (his own playbook).
> - **All Scripture is the Berean Standard Bible (BSB)**, which is public domain, so exact verse text ships in `content/*.json` and the repo stays free to publish. Every verse was checked against the BSB text on 21 Dec 2026 (see `docs/VERSE_CHECK.md`). Truth cards now show a short BSB excerpt as well as the reference.
> - The UX flow, routes and screen list are updated to match. Everything else from the earlier version is kept: no streaks, faith never linked to results, privacy, and nothing personal about the athlete in the repo.

## 1. Product overview

NEXT PLAY is a private daily companion for a 13-year-old basketball player. It trains one habit above all: responding to a giant (a bigger opponent, a missed shot, a hard task) by stepping in instead of shrinking back. It does this through short daily sessions that combine:

- **Identity before performance.** Every session starts from "Chosen": the athlete's worth is settled before he plays.
- **The David and Goliath story** as the app's core language (Chosen, Giants, Stones, Lion & bear).
- **One physical reset**, drilled until automatic: **Ball it up · Blow it out · Next**.
- **Real stories** of athletes who were overlooked, undersized or failed, and kept going.
- **Scripture and light journalling.** All verse text is the Berean Standard Bible (BSB). See section 7, Scripture text.

The app is a static PWA on GitHub Pages. It has no accounts, no server and no analytics. All personal data stays in the browser on the athlete's phone.

### Users

| User | Needs |
| --- | --- |
| Athlete (13) | A 2–4 minute daily session; a reset he can do anywhere; private journalling; no guilt for missed days |
| Parents (admin) | Set the start date and season days; preview any day; know content is safe; never read his journal; a car-ride card and Huddle question for after games |

### Core vocabulary (use consistently in UI copy)

| Word | Meaning | Where it appears |
| --- | --- | --- |
| Chosen | Worth is settled before performance | Opening line of every session |
| Giant | Anything that feels too big, on or off the court | Titles, prompts, "Giants faced" total |
| Goliath | Bigger, stronger or older opponent | Play card, prompts, "Goliath reps" total |
| Stones | The athlete's plays and tools | Navigation tab "Stones" |
| Lion & bear | Proof from his own past that he can face giants | Journal history ("Lion & bear") |
| Slingshot | What Phase 1 builds | Phase 1 name |
| The battle is the LORD's | Effort is his; outcomes are God's | Truth cards, game day |
| Inspire · Lock in · Reflect | The three moments every routine is built from | Today cards, session kickers |
| Huddle | One family question on Sunday evening, answered face to face | Sunday overlay, parent card |

**Theology guardrail:** never link faith to results. No "trust God and you'll win". A giant faced is a win whatever the score.

### Totals (all only go up)

| Total | Counts | Shown on |
| --- | --- | --- |
| Stones gathered | Phase 1 days opened at least once (max 28) | Today progress row, Days, Done |
| Giants faced | Every rep he logs: reps entered in Reflect plus "+1" taps on any play card | Today, Stones |
| Goliath reps | The Goliath subset of Giants faced | Today, Stones, Lock in target |
| Resets | Reset reps finished in sessions, Lock in and the drill. **SOS resets are never counted** | Stones |

Every screen that shows a total reads the same stored value, so the numbers always match across screens.

## 2. One routine engine, three moments

Every routine in the app, from a Phase 1 morning to a grading-game Sunday, is made from the same three moments. The **day type** decides which moments appear on Today, in what order, and how long each is. Content changes; the engine does not.

| Moment | When | Building blocks | Length |
| --- | --- | --- | --- |
| **Inspire** | Before the day | Chosen line → the day's page (Inspired by Others or Hear God Speak) → one reset rep | 2–4 min |
| **Lock in** | Before a hard thing: practice, a game, a test, between tournament games | Pick **one controllable** → set a **Goliath-rep target** → read **one play card** → one reset rep | 2–3 min (practice, test); 8–10 min (game) |
| **Reflect** | After practice and games | How did it go → did I do my controllable → log reps against the target → one line (best rep) → breath prayer | 2 min (practice); 3–4 min (game) |

Rules for the engine:

- **One controllable, not three.** He picks one from a short list (Goliath reps, Open shots taken, Talk on defence, Box-outs, Sprint back, Effort on D), or writes his own. Fewer choices before a game means less to think about.
- **The Goliath-rep target** is a number from 1 to 5. Reflect shows the target next to what he logged, with no "missed" wording: "Target 3 · you logged 4" or "Target 3 · you logged 1. That's still a rep."
- **The play card** is the one that fits the moment: Goliath before practice and games, Stuck Question before a test. He can swap it with one tap.
- **Game Lock in** adds two steps after the play card: 2 minutes of imagery (Goliath, miss and recover, my highlight) and a closing card, "The battle is the LORD's."
- **Test Lock in** uses school wording ("one question at a time", "skip it, blow it out, come back") and the Stuck Question card.
- **Reflect "How did it go?"** offers Good · OK · Rough one. **Rough one** goes straight to the rough day routine and skips all logging for that Reflect.
- Lock in and Reflect are **before and after** only. Nothing in the app is used during a practice or game (see Out of scope).
- Every moment can be skipped. A skipped moment is never mentioned again.

### Day types and which moments show on Today

| Day type | Phase 1 (from `phase1Start`) | Phase 2 Season Mode (from `gradingStart`) |
| --- | --- | --- |
| `training` | Inspire (today's numbered day) + **Lock in** (before practice) + **Reflect** (after practice) | Short Inspire (Chosen line + kept verse card, 1 min) + Lock in (2–3 min) + Reflect (2 min) |
| `game` | Not used in Phase 1 (grading starts after Day 28) | Short Inspire + **game Lock in** (8–10 min) + game Reflect, unlocked **2 hours after tip-off** + Huddle on Sunday evening |
| `rest` | Inspire only (today's numbered day) | A "Hear God Speak" page (reuses the Phase 1 scripture template) |
| `huddle` | Sunday evening overlay, from Day 7 | Sunday evening overlay |

`training` days are the configured `trainingDays` on or after `preseasonStart`. Before `preseasonStart`, every Phase 1 day is a rest day (Inspire only).

## 3. Phases

### Phase 1: BUILDING YOUR SLINGSHOT (28 days)

**Recommended length: 28 days (4 weeks).**

Why 28 days:
- Structured mental-skills programmes for athletes and evidence-based mindfulness courses (for example 8-week MBSR) typically run 4–8 weeks; 4 is the shortest length that allows a week each for four distinct themes.
- Brief, well-designed mindset interventions can shift how teenagers appraise stress (Yeager et al., 2022, *Nature*), so the content does not need to be long; repetition matters more.
- Habits keep strengthening well beyond a month (median about 66 days to automaticity in Lally et al., 2010). Phase 1 lays the foundation and Phase 2 keeps the same daily habit going, which takes the total past 66 days.
- Engagement with wellbeing apps drops off after a few weeks, so a clear finish line (Day 28) helps.
- With the default start, the 28 days run exactly alongside February pre-season training (3x weekly), so the athlete uses Lock in, the reset and Reflect in real sessions, and Day 28 lands on the eve of the first grading game.

Alternative: a 40-day version (Goliath taunted Israel for 40 days, 1 Samuel 17:16) is supported by the schema (`lengthDays`) but needs 12 more days of content. Ship 28 first.

**Weekly themes**

| Week | Days | Theme | Big idea |
| --- | --- | --- | --- |
| 1 | 1–7 | CHOSEN | God picked the youngest and smallest. Worth before work. |
| 2 | 8–14 | GIANTS | Name your giant. Fear is real; it doesn't get the last word. |
| 3 | 15–21 | STONES | Prepare: the lion and the bear, your own tools, the reset. |
| 4 | 22–28 | THE BATTLE IS THE LORD'S | Step out. Effort is yours, the outcome is God's. |

**Inspire: two alternating day types**

| Type | Days | Purpose |
| --- | --- | --- |
| `inspiration`: "Inspired by Others" | Odd days (1, 3 … 27): 14 days | A real story on video, a "what did they do next?" question, a truth card |
| `scripture`: "Hear God Speak" | Even days (2, 4 … 28): 14 days | A verse, a plain-words line, one prompt, a quick journal |

Every Inspire session ends with one **Ball it up · Blow it out · Next** rep (about 30 seconds), then the Done screen ("Stone gathered").

**Lock in and Reflect in Phase 1.** On each configured training day from `preseasonStart` (default Monday 1 February 2027, three sessions a week), Today also shows a **Lock in** card before practice and a **Reflect** card after practice (section 2). With the defaults that is 12 pre-season practices inside the 28 days, so the reset and the controllable are rehearsed in real sessions before grading starts. Lock in and Reflect do not change the day number or Stones gathered; only opening the day's Inspire page gathers a stone.

### Phase 2: SEASON MODE

Begins automatically on `gradingStart` (default Sunday 28 February 2027). It is a working mode in v1, built from the same three moments. Day content is chosen by **day type** instead of a numbered sequence:

| Day type | When | Today shows |
| --- | --- | --- |
| `training` | Configured training days (3 per week) | Short Inspire · **Lock in** (pre-practice, 2–3 min: one controllable plus a Goliath-rep target) · **Reflect** after practice (2 min) |
| `game` | Configured game day (default Sunday) | Short Inspire · **Lock in** pre-game (8–10 min) · **Reflect** unlocked 2 hours after tip-off (tip-off time entered in Lock in or Settings; if none, 6 pm) · Huddle in the evening |
| `rest` | All other days | A "Hear God Speak" page (reuses the Phase 1 scripture template) |
| `huddle` | Sunday evening (overlay, after 5 pm) | One family conversation question, answered face to face |

Season content comes from `content/phase2.json` (verses for rest days, Huddle questions, game-day truth cards). Phase 1 days stay available to revisit in Days.

### After the content runs out: his playbook

The 28 days and the season content are the course. When they run out, the app becomes his own playbook and tool, not a library he has finished:

- **His own plays.** In Stones he writes plays for new giants (high school trials, exams, a new team) using the same IF · I SAY · I DO card.
- **Kept verse cards.** Any verse or truth card can be kept with one tap ("Keep card"). Kept cards are rewritten in his own words if he wants, and rest days and short Inspire moments draw from them first.
- **The reset** stays one tap away on every screen.
- **Lifetime totals** (Giants faced, Goliath reps, Resets) keep growing and never reset.
- **New seasons restart the engine.** A parent sets new season dates in Settings; the three moments start again with his playbook, his kept cards and his totals. No new content is needed from the parents.

## 4. Configurable start date

Nothing is hard-coded. `content/config.json` supplies defaults; the parent Settings screen overrides them and saves to IndexedDB.

| Setting | Default | Notes |
| --- | --- | --- |
| `phase1Start` | `gradingStart − lengthDays` = 2027-01-31 | Any date. Changing it recalculates everything |
| `preseasonStart` | 2027-02-01 | Lock in and Reflect start showing on training days from this date |
| `gradingStart` | 2027-02-28 | Phase 2 Day 1 |
| `trainingDays` | `["tue","thu","sat"]` (placeholder) | Parents set the real 3 days |
| `gameDay` | `"sun"` | |
| `defaultTipoff` | `"18:00"` | Used when no tip-off time is entered; Reflect unlocks 2 hours later |
| `huddleFrom` | `"17:00"` | Sunday Huddle overlay appears after this time |
| `timezone` | Device local time | All dates are calendar dates (`YYYY-MM-DD`), never UTC timestamps |

### Schedule calculation

```
todayKey   = local calendar date, "YYYY-MM-DD"
dayNumber  = daysBetween(phase1Start, todayKey) + 1      // date-only arithmetic

if todayKey < phase1Start         → state "before"  (countdown; Day 1 preview allowed)
else if dayNumber <= lengthDays   → state "phase1"  (today's session = day dayNumber)
else if todayKey < gradingStart   → state "gap"     (Phase 1 complete; any day can be replayed)
else                              → state "phase2"  (Season mode; day type by weekday)

dayType(todayKey):
  if weekday == gameDay and state == "phase2"                        → "game"
  if weekday in trainingDays and todayKey >= preseasonStart          → "training"
  else                                                               → "rest"
huddle overlay: weekday == "sun" and local time >= huddleFrom and (state == "phase2" or dayNumber >= 7)
```

`daysBetween` must work on calendar dates (parse `YYYY-MM-DD` into `Date.UTC(y, m-1, d)` and divide by 86,400,000), so daylight-saving changes and time zones never shift a day.

### Missed days

- Today's session is always the calendar day. There is no catch-up pressure.
- Every unlocked earlier day is in the **Days** list and can be opened at any time.
- Future days are locked, except in parent Preview mode.
- No streaks, no "missed" counts. Totals only go up ("Stones gathered" = days opened at least once).
- After 3+ days away, Home shows "Welcome back. Next play." once.
- A Lock in or Reflect that wasn't done simply disappears at the end of the day. It is never listed as missed.

## 5. Hard moments and parents

### SOS reset (one tap, no logging)

- The **Reset now** button sits at the bottom of Today, in thumb reach, above the tab bar, and is also in Stones. One tap opens the SOS screen in under 2 seconds with no questions.
- The SOS screen is dark and calm: the three step chips (Ball it up · Blow it out · Next), the breathing ring and one line of words. It plays the reset once and loops if left open.
- **Nothing is logged.** SOS resets don't add to Resets, Giants faced or the journal, and nothing records that SOS was opened.
- Two ways out: **"I'm good. Next play."** (back to where he was) and **"Still rough"** (opens the rough day routine).

### Rough day routine (no stats)

Reached from Reflect ("Rough one"), from SOS ("Still rough") and from a small "Rough day?" link on Today. It shows no numbers, targets or totals.

1. **Name it:** one tap from Embarrassed, Not good enough, Angry, Sad, Left out (optional, not saved unless he taps Save).
2. **One long breath:** opens the SOS ring for one breath.
3. **What's still true:** one truth card from `content/moments.json` (for example "Still chosen. One bad night is not the end: after Peter's worst night, Jesus gave him a job." John 21:15–17).
4. **"I'll go find Mum or Dad"**: a reminder to talk in person. It sends nothing and notifies no one.
5. **"I'm OK for now"**: back to Today.

### Parent car-ride card

- A parent screen, opened from Settings (behind the PIN). It shows nothing about the athlete's data.
- Content: "Your first words: 'I love watching you play.'"; no game talk unless he starts it; if he vents, reflect, don't argue; later, one question ("What's one rep you're proud of?" or "Did you get a Goliath rep?").
- A footer states that parents can't see his journal, moods or whether he did a routine.

### Sunday Huddle

- On Sunday evening (after `huddleFrom`) Today shows a **Huddle** card. Opening it shows one question for the family, from `content/phase2.json` (for example "Where did you see someone be brave this week?").
- It is answered face to face. The app stores no answer. The only button is **"We talked"**, which closes it for the week.
- The same question appears on the parent car-ride card so parents can bring it up.

## 6. UX flow

```
First launch → Welcome (what this is, private by default)
            → Parent setup (PIN, start date, training days, game day)  [can be skipped; defaults apply]
            → Athlete setup (pick a name for himself in the app, reminder time note)
            → Today

Today (Phase 1)
  ├─ Chosen card (identity line)
  ├─ Inspire card: "Day 5 of 28 · Inspired by Others · 3 min"  → Day page → Reset rep → Done ("Stone gathered") → Today
  ├─ Lock in card (training days from preseasonStart): "Before training · 3 min" → Lock in → Today
  ├─ Reflect card (training days, after practice): "After training · 2 min" → Reflect → Today (or → Rough day)
  ├─ Phase progress: 28 small stones, opened days filled (no streak)
  ├─ Totals: Stones gathered · Giants faced
  ├─ "Rough day?" link → Rough day
  ├─ Settings gear (asks for the parent PIN) → Settings
  ├─ Reset now (bottom, thumb reach; 1 tap, no questions) → SOS
  └─ Tabs: Today · Days · Stones · Journal

Today (Season mode)
  ├─ Chosen card
  ├─ Day type line: "Game day · Season week 2"
  ├─ Lock in (pre-game, 8–10 min) → Lock in → Today
  ├─ Reflect (locked until 2 h after tip-off) → Reflect → Today
  ├─ Huddle card (Sunday evening) → Huddle → Today
  ├─ Rest days: Hear God Speak card → Day page
  ├─ Totals: Giants faced · Goliath reps
  └─ Reset now (bottom) → SOS

Welcome back (3+ days away, once) → Today
Days → 28 days by week; opened, today, locked; open any unlocked day; Season mode date
Stones → Reset now · reset drill · play cards (Goliath, Next shot, Stuck question, his own) → play card · kept verse cards · lifetime totals
Journal → all entries, newest first (Write a line, Hear God Speak answers, Reflect best reps); filter Lion & bear; private
Settings (parent, PIN) → dates, training/game days, tip-off, preview any day, car-ride card, Huddle, export/import, reset app, About (version and Bible attribution)
SOS → I'm good. Next play. (back) · Still rough → Rough day
Rough day → What's still true → I'll go find Mum or Dad · I'm OK for now → Today
Huddle → We talked → Today
```

### Routes

Hash-based (see ARCHITECTURE).

| Route | Screen |
| --- | --- |
| `#/welcome` | Welcome |
| `#/setup/parent` | Parent setup |
| `#/setup/athlete` | Athlete setup |
| `#/` | Today (Phase 1 or Season mode; Welcome back shows here once) |
| `#/day/:n` | Phase 1 day page (inspiration or scripture) |
| `#/day/:n/reset` | Reset rep at the end of a session |
| `#/day/:n/done` | Done ("Stone gathered") |
| `#/rest/:date` | Season rest-day Hear God Speak page |
| `#/lockin/:kind` | Lock in, `kind` = `practice` \| `game` \| `test` |
| `#/reflect/:kind` | Reflect, `kind` = `practice` \| `game` |
| `#/sos` | SOS reset (no logging). `#/reset` redirects here |
| `#/rough` | Rough day routine |
| `#/huddle` | Sunday Huddle |
| `#/days` | Days list |
| `#/stones` | Stones |
| `#/stones/drill` | Reset drill (counted reps) |
| `#/stones/play/:id` | Play card (built-in or his own) |
| `#/journal` | Journal |
| `#/settings` | Parent settings (PIN) |
| `#/settings/car-ride` | Parent car-ride card |

### Screen list (matches the "Next Play app screens" mockup)

Welcome · Parent setup · Athlete setup · Welcome back · Today (Phase 1) · Inspired by Others day · Hear God Speak day · Reset rep · Done · Lock in · Play card (Goliath) · Reflect · Today (Season mode) · Days · Stones · Journal · Settings · SOS reset · Rough day · Parent car-ride card · Sunday Huddle.

## 7. Page templates

All Inspire day pages follow the **SMILE AT THE GIANT** mockup: same order, tone and spacing. Full layout specs are in `docs/DESIGN.md`.

### Inspired by Others (`inspiration`)

1. Top bar: back button · "Needs internet" pill (only shown when offline or when the clip is not yet reviewed, as "Clip coming soon")
2. Kicker: `Inspired by Others · Day 5 · 3 min`
3. Title (condensed caps): e.g. `SMILE AT THE GIANT`
4. Video tile (YouTube thumbnail, or a dark court graphic if it can't load; 16:9, or 9:16 for Shorts; play button, "YouTube · tap to play"). Tap loads the privacy-enhanced player in place
5. Clip title (bold) + one or two sentence story
6. Question card: "After the miss, what did he do next?" with two tap answers. A day can add a "think back" card under it: a question with key words from earlier days (Day 25)
7. Truth card (blue): a "Chosen" line, a short BSB excerpt of the verse in italics, and the reference with `· BSB`, with **Keep card**
8. Buttons: **Write a line** (opens a one-line journal sheet) · **Next play** (primary → reset rep)

### Hear God Speak (`scripture`)

1. Top bar: back button
2. Kicker: `Hear God Speak · Day 6 · 2 min`
3. Title (condensed caps)
4. Verse card (white, large text): the full BSB text, then the reference and `· BSB`, and **Keep card**
5. "In plain words" line
6. Prompt (one question)
7. Three quick-tap answers, plus a text box "Or say it in your own words"
8. Buttons: **Save** (secondary) · **Next play** (primary → reset rep)

### Lock in

1. Top bar: close button · context pill ("Training at 5:30 pm" or "Tip-off in 52 min")
2. Kicker: `Lock in · Before training · 3 min` (or `Before the game · 9 min`, `Before the test · 2 min`)
3. Title: `LOCK IN`
4. Step 1 card, expanded: **Pick one controllable** (chips, one selected, "Write my own")
5. Step 2 card: **Goliath-rep target** (− number +, 1–5)
6. Step 3 card: **My play card** (title + I SAY line; tap opens the card; "Swap")
7. Game only: Step 4 imagery (2 min) and Step 5 "The battle is the LORD's"
8. Last step: **One reset rep** (Ball · Blow · Next)
9. Primary button: **Lock in. Go play.** → Today

### Reflect

1. Top bar: close button · kicker `Reflect · After training · 2 min`
2. Title: `WHAT I CONTROLLED`
3. **How did it go?** Good · OK · Rough one (Rough one → rough day routine)
4. **My controllable**: did I do it? Yes · Some · Not today
5. **Goliath reps**: − number + with "Target 3" beside it
6. **One line**: best rep (text box)
7. Breath prayer card: "Breathe in: *I am chosen.* Breathe out: *The battle is yours.*"
8. Primary button: **Done. Next play.** → Today

### Scripture text

- **Translation:** the Berean Standard Bible (BSB) everywhere. It was dedicated to the public domain on 30 April 2023, so the exact text can live in this public repo. Do not mix in other translations; most modern ones (NIV, ESV, NLT, The Message) are copyrighted.
- **Where the text lives:** only in `content/*.json` (`verse.text` on Hear God Speak pages and rest days, `verseText` on truth and game-day cards). Components never contain verse text.
- **Exact wording:** text is copied character for character from the BSB, including its curly quotes and capitalised LORD. Multi-verse passages are the verses joined with a single space. Psalm headings are not shown; where a verse starts with one, the card uses an excerpt.
- **Excerpts:** a card may show `excerpt` / `verseExcerpt` instead of the whole passage. It must be an exact substring of the BSB text (checked by `npm run content:check`). Show `…` before it when words come before it in the passage, and after it when words (not just punctuation) follow.
- **Labels:** every verse shows its reference and `· BSB`.
- **Attribution:** Settings has an **About** row that shows the app version and this line: "Scripture quotations are from the Berean Standard Bible (BSB). The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain." The text is in `content/config.json` (`scripture.attribution`).
- **Missing text:** if a verse ever has no text, the card shows "Open your Bible to {ref}." and `content:check` fails the build.
- **Own words:** kept cards he rewrites in his own words are labelled "My words" and are never shown as a quotation.

## 8. Out of scope for v1

Accounts, cloud sync, push notifications (use an iPhone Shortcuts automation instead), parent dashboards, social features (including sending messages or summaries to parents), analytics, Apple Watch, voice notes (planned for v2), and anything used **during** games or practices (Lock in and Reflect are before and after only).
