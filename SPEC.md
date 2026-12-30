# NEXT PLAY: Product Specification

> **Dark redesign (22 Dec 2026, M8)**
> - The app has one permanent dark look, with ten local scene images and Source Serif 4 for Scripture. Tokens, scenes and components are in `docs/DESIGN.md`.
> - Routes, data, settings and product rules don't change. Day pages are now stepped, the reset rep and SOS walk through Ball · Blow · Next before the way out shows, a locked Reflect shows when it opens instead of going back to Today, and the day question gives one line of feedback.
> - Rough day ends with a quiet Kids Helpline link (`moments.json` `roughDay.helpline`).

> **Final content round (22 Dec 2026, later)**
> - **Clips picked by the parents.** Ten of the eleven clips are short clips the parents chose and watched (`reviewed: true`); Day 3's Isaiah Thomas Short has since been reviewed too. New day themes: Loved, no matter what (Day 1), Last pick, not last chapter (3), No make without misses (9), Be bold, love others (11), Bounce back (21) and Imperfect is powerful (27).
> - **Three Bible devotions** replace clips on Days 13 (Faith over fear), 19 (Heart and hands) and 25 (For the joy set before Him, Hebrews 12:2). They are `scripture` days with two new optional fields, `reading` (2-4 short paragraphs) and `prayer`, and a 4-minute length. Odd days are no longer always clip days: the day type comes from `phase1.json`.
> - Seven new BSB references, all checked (see `docs/VERSE_CHECK.md`).
>
> **Changes in this version (22 Dec 2026)**
> - **Five Stones** (new section 3a and `docs/STONES.md`): five values he chooses from 12 Christian virtues in plain words, each with a BSB verse, a moment from David's life and four "Choose God's way" examples that anchor his choices against feelings, circumstances, failing and other people. Day 1 introduces them, Day 7 he picks draft stones, Days 14 and 21 are stone checks, Day 24 sets his five for the season and Day 28 carries them. He can change them any time in Journal. Stones are never scored.
> - **The 28 days are rewritten** around self-worth, gratitude and joy, with David's ups and downs running through all four weeks: CHOSEN, GIANTS, GET BACK UP, STONES AND THE BATTLE. Every day spotlights one stone and ends with **Today's play** (Say it · Thank · Do it), one concrete action for today, built on the daily habit Catch · Swap · Thank · Next.
> - "Stones gathered" is renamed **Days done**, and the Done screen says "Today's rep done", so "stones" only ever means his five values.
> - New content file `content/stones.json`; new screens 22-25; Dexie version 2 adds `myStones`. Every verse is BSB and checked again (see `docs/VERSE_CHECK.md`).
>
> **Earlier changes (21 Dec 2026)**
> - The app is now **one routine engine with three moments: Inspire, Lock in and Reflect** (new section 2). Every routine is the same building blocks in a different order.
> - **Lock in** and **post-practice Reflect** move up into Phase 1. They run on the configured pre-season training days from Monday 1 February 2027, alongside the 28 days.
> - **Phase 2 Season Mode is now a real mode**, not a "Coming soon" card: training, game, rest and Sunday Huddle days are built from the same three moments.
> - **New:** SOS reset as one tap with no logging, the rough day routine (no stats), the parent car-ride card, the Sunday Huddle question, and what the app becomes after the content runs out (his own playbook).
> - **All Scripture is the Berean Standard Bible (BSB)**, which is public domain, so exact verse text ships in `content/*.json` and the repo stays free to publish. Every verse was checked against the BSB text on 21 Dec 2026 (see `docs/VERSE_CHECK.md`). Truth cards now show a short BSB excerpt as well as the reference.
> - The UX flow, routes and screen list are updated to match. Everything else from the earlier version is kept: no streaks, faith never linked to results, privacy, and nothing personal about the athlete in the repo.

## 1. Product overview

NEXT PLAY is a private daily companion for a 13-year-old basketball player. It trains one habit above all: responding to a giant (a bigger opponent, a missed shot, a hard task) by stepping in instead of shrinking back. It does this through short daily sessions that combine:

- **Identity before performance.** Every session starts from "Chosen": the athlete's worth is settled before he plays.
- **The David and Goliath story** as the app's core language (Chosen, Giants, Stones, Lion & bear), with David's ups and downs across the 28 days.
- **Five Stones:** five values he chooses (Christian virtues in plain words) that anchor his choices when feelings, circumstances, failure or other people push him the wrong way (section 3a).
- **Today's play:** every day ends with one thing to say, one thanks and one concrete action for today.
- **One physical reset**, drilled until automatic: **Ball it up · Blow it out · Next**.
- **Real stories** of athletes who were overlooked, undersized or failed, and kept going.
- **Scripture and light journalling.** All verse text is the Berean Standard Bible (BSB). See section 7, Scripture text.

The app is a static PWA on GitHub Pages. It has no accounts, no server and no analytics. All personal data stays in the browser on the athlete's phone.

### Users

| User | Needs |
| --- | --- |
| Athlete (13) | A 2–4 minute daily session; a reset he can do anywhere; private journalling; no guilt for missed days |
| Parents (admin) | Set the season dates and the week's practices and games; open any day; know content is safe; never read his journal; a car-ride card and Huddle question for after games |

### Core vocabulary (use consistently in UI copy)

| Word | Meaning | Where it appears |
| --- | --- | --- |
| Chosen | Worth is settled before performance | Opening line of every session |
| Giant | Anything that feels too big, on or off the court | Titles, prompts, "Giants faced" total |
| Goliath | Bigger, stronger or older opponent | Play card, prompts, "Goliath reps" total |
| Stones | His **Five Stones**: the five values he chose, plus his plays and tools in the same bag | Navigation tab "Stones", Journal → My Stones, stone spotlight on every day page |
| Choose God's way | The choice a stone anchors, shown as "Instead of … / God's way …" | Stone detail, spotlight chip |
| Today's play | The end of every Inspire day: Say it · Thank · Do it | Day pages, Done, Yesterday's play card |
| Lion & bear | Proof from his own past that he can face giants | Journal history ("Lion & bear") |
| Slingshot | What Phase 1 builds | Phase 1 name |
| The battle is the LORD's | Effort is his; outcomes are God's | Truth cards, game day |
| Inspire · Lock in · Reflect | The three moments every routine is built from | Today cards, session kickers |
| Huddle | One family question on Sunday evening, answered face to face | Sunday overlay, parent card |

**Theology guardrail:** never link faith to results. No "trust God and you'll win". A giant faced is a win whatever the score.

### Totals (all only go up)

| Total | Counts | Shown on |
| --- | --- | --- |
| Days done | Days of the book read through to Today's play at least once (max 28) | Today progress row, Days, Done |
| Giants faced | Every rep he logs: reps entered in Reflect plus "+1" taps on any play card | Today, Stones |
| Goliath reps | The Goliath subset of Giants faced | Today, Stones, Lock in target |
| Resets | Reset reps finished in sessions, Lock in and the drill. **SOS resets are never counted** | Stones |

Every screen that shows a total reads the same stored value, so the numbers always match across screens.

## 2. One routine engine, three moments

Every routine in the app, from a Phase 1 morning to a grading-game Sunday, is made from the same three moments. The **day type** decides which moments appear on Today, in what order, and how long each is. Content changes; the engine does not.

| Moment | When | Building blocks | Length |
| --- | --- | --- | --- |
| **Inspire** | Before the day | Chosen line → Yesterday's play check-in (from Day 2, once a day) → the day's page with stone spotlight and **Today's play** → stone moment (Days 1, 7, 14, 21, 24, 28) → one reset rep | 2–4 min (Day 1 and Day 7 up to 6 min) |
| **Lock in** | Before a hard thing: practice, a game, a test, between tournament games | Pick **one controllable** → take a stone (optional, once he has stones) → set a **Goliath-rep target** → read **one play card** → one reset rep | 2–3 min (practice, test); 8–10 min (game) |
| **Reflect** | After practice and games | How did it go → did I do my controllable → log reps against the target → 2-minute stop (best rep, free data, one truth; all optional) → breath prayer | 2 min (practice); 3–4 min (game) |

Rules for the engine:

- **One controllable, not three.** He picks one from a short list (Goliath reps, Open shots taken, Talk on defence, Box-outs, Sprint back, Effort on D, Hold follow-through), or writes his own. Fewer choices before a game means less to think about. The card is headed **My Job / Not My Job**: a process anchor ("Check the rep, not the rim.", or "Check the steps, not the score." before a test) sits above the chips, and a muted line below names what isn't his job. That line is read only.
- **The Goliath-rep target** is a number from 1 to 5. Reflect shows the target next to what he logged, with no "missed" wording: "Target 3 · you logged 4" or "Target 3 · you logged 1. That's still a rep."
- **The play card** is the one that fits the moment: Goliath before practice and games, Stuck Question before a test. He can swap it with one tap.
- **Game Lock in** adds two steps after the play card: 2 minutes of imagery (Goliath, miss and recover, my highlight) and a closing card, "The battle is the LORD's."
- **Test Lock in** uses school wording ("one question at a time", "skip it, blow it out, come back") and the Stuck Question card.
- **Reflect "How did it go?"** offers Good · OK · Rough one. **Rough one** goes straight to the rough day routine and skips all logging for that Reflect.
- Lock in and Reflect are **before and after** only. Nothing in the app is used during a practice or game (see Out of scope).
- Every moment can be skipped. A skipped moment is never mentioned again.

### Two streams

Next Play runs two streams that never affect each other:

1. **The book.** 28 day devotions, all open from the start. He can read them in any order, go back, or skip ahead. "Day 5" is a page number, not a date. Today shows his bookmark: the next unread day after the last one he read. When he has read all 28 he can open any of them again.
2. **Habits.** Lock in, Reflect, the Season Inspire card, the stone check and the Sunday Huddle. These follow the parents' dates and the week's practices and games only, wherever he is in the book.

### Day types and which moments show on Today

The book card shows every day, after the habits.

| Day type | Before the season | Season Mode (from `gradingStart`) |
| --- | --- | --- |
| `training` | **Lock in** (before practice) + **Reflect** (after practice) | Short Inspire (Chosen line + kept verse card, 1 min) + Lock in (2–3 min) + Reflect (2 min) |
| `game` | Not used before the season | Short Inspire + **game Lock in** (8–10 min) + game Reflect, unlocked **2 hours after tip-off** + Huddle on Sunday evening |
| `rest` | The book only | A "Hear God Speak" page (reuses the Phase 1 scripture template) |
| `huddle` | Sunday evening overlay | Sunday evening overlay |

`training` days are the days with a practice in `sessions`, on or after `preseasonStart`. A day with several practices or games shows a Lock in and a Reflect for each, in time order, and each game Reflect unlocks from its own tip-off. A day with both is a `game` day. Before `preseasonStart`, every day is a rest day (the book only).

## 3. Phases

### Phase 1: BUILDING YOUR SLINGSHOT (28 days)

**Recommended length: 28 days (4 weeks).**

Why 28 days:
- Structured mental-skills programmes for athletes and evidence-based mindfulness courses (for example 8-week MBSR) typically run 4–8 weeks; 4 is the shortest length that allows a week each for four distinct themes.
- Brief, well-designed mindset interventions can shift how teenagers appraise stress (Yeager et al., 2022, *Nature*), so the content does not need to be long; repetition matters more.
- Habits keep strengthening well beyond a month (median about 66 days to automaticity in Lally et al., 2010). Phase 1 lays the foundation and Phase 2 keeps the same daily habit going, which takes the total past 66 days.
- Engagement with wellbeing apps drops off after a few weeks, so a clear finish line (Day 28) helps.
- He can read the 28 days alongside February pre-season training (3x weekly) while Lock in, the reset and Reflect run in real sessions, but neither waits for the other.

Alternative: a 40-day version (Goliath taunted Israel for 40 days, 1 Samuel 17:16) is supported by the schema (`lengthDays`) but needs 12 more days of content. Ship 28 first.

**Weekly themes**

| Week | Days | Theme | David | Big idea | Stones goal |
| --- | --- | --- | --- | --- | --- |
| 1 | 1–7 | CHOSEN | 1 Samuel 16: the shepherd boy anointed | God picked the shepherd boy. My worth is settled before I play. | Discover; pick draft stones on Day 7 |
| 2 | 8–14 | GIANTS | 1 Samuel 17:1-33: Goliath taunts, Eliab mocks, Saul doubts | Fear and "not good enough" are real. I swap the lie for what God says. | Test; stone check on Day 14 |
| 3 | 15–21 | GET BACK UP | Psalm 37, Psalm 51, Ziklag | David fell and lost, then found strength and joy in the LORD again. So can I. | Hold; stone check on Day 21 |
| 4 | 22–28 | STONES AND THE BATTLE | 1 Samuel 17:34-48, 2 Samuel 6 | I remember, use my own stones, play with joy and leave the result to God. | Carry; set your five on Day 24, carry them on Day 28 |

The week data, including `david` and `stonesGoal`, is in `content/phase1.json` → `weeks`. 20 of the 28 days call back to David.

**Inspire: two alternating day types**

| Type | Days | Purpose |
| --- | --- | --- |
| `inspiration`: "Inspired by Others" | Days 1, 3, 5, 7, 9, 11, 15, 17, 21, 23, 27: 11 days | A real story on a short video, a "what did they do next?" question, a truth card |
| `scripture`: "Hear God Speak" | Every even day, plus the Bible devotions on Days 13, 19 and 25: 17 days | A verse, a plain-words line, one prompt, a quick journal. Devotion days add a short reading (`reading`) and a prayer (`prayer`) |

Clip days and Bible devotions are spread so every week has at least two clips and no two devotions fall in the same week. The day type always comes from `phase1.json`; never derive it from odd or even.

Every Inspire day page ends with **Today's play** (Say it · Thank · Do it, from the day's `sayIt` and `doIt`), then **Next play** → the stone moment on Days 1, 7, 14, 21, 24 and 28 → one **Ball it up · Blow it out · Next** rep (about 30 seconds) → the Done screen ("Today's rep done", with the Do it line repeated). The daily habit behind it is **Catch · Swap · Thank · Next** (`phase1.habit`). Details in `docs/STONES.md` §3.

**Lock in and Reflect before the season.** On each configured training day from `preseasonStart` (default Monday 1 February 2027, three sessions a week), Today also shows a **Lock in** card before practice and a **Reflect** card after practice (section 2). With the defaults that is 12 pre-season practices, so the reset and the controllable are rehearsed in real sessions before grading starts. Lock in and Reflect do not change his place in the book or Days done; only reading a day through to Today's play counts toward Days done.

### 3a. Five Stones (all phases)

Full spec in `docs/STONES.md`; content in `content/stones.json`.

- **What:** 12 preselected stones (Brave, Thankful, Joyful, Never quit, Humble, Team first, Self-control, Honest, Forgiving, Work for God, Trust God, Respect). Each has a one-line choice, a truth card with a BSB verse, a moment from David's life (pointer only) and four anchors: *When I feel it*, *When things go wrong*, *When I mess up*, *When other people*, each written as "Instead of … / God's way …". He picks up to five, at least one, and can write his own.
- **When:** Day 1 intro (browse and star) · Day 7 pick draft stones · Day 14 and Day 21 stone checks · Day 24 set his five and tap the one he'll need most · Day 28 carry them into the season · any time in Journal → My Stones · Season mode: an optional stone check on the first rest day of each month · Lock in: optional "take a stone".
- **Every day:** a stone spotlight chip on the day page (`stoneId`), with one God's way line and a tap through to the stone.
- **Rules:** stones don't make him chosen (he already is); they are never scored, counted or ticked off; changing one is never framed as failing; custom stones stay on the device.

### Phase 2: SEASON MODE

Begins automatically on `gradingStart` (default Sunday 28 February 2027). It is a working mode in v1, built from the same three moments. Day content is chosen by **day type** instead of a numbered sequence:

| Day type | When | Today shows |
| --- | --- | --- |
| `training` | Configured training days (3 per week) | Short Inspire · **Lock in** (pre-practice, 2–3 min: one controllable plus a Goliath-rep target) · **Reflect** after practice (2 min) |
| `game` | Configured game day (default Sunday) | Short Inspire · **Lock in** pre-game (8–10 min) · **Reflect** unlocked 2 hours after tip-off (tip-off time entered in Lock in or Settings; if none, 6 pm) · Huddle in the evening |
| `rest` | All other days | A "Hear God Speak" page (reuses the Phase 1 scripture template) |
| `huddle` | Sunday evening (overlay, after 5 pm) | One family conversation question, answered face to face |

Season content comes from `content/phase2.json` (verses for rest days, Huddle questions, game-day truth cards). The book stays open in Days all season.

### After the content runs out: his playbook

The 28 days and the season content are the course. When they run out, the app becomes his own playbook and tool, not a library he has finished:

- **His own plays.** In Stones he writes plays for new giants (high school trials, exams, a new team) using the same IF · I SAY · I DO card.
- **Kept verse cards.** Any verse or truth card can be kept with one tap ("Keep card"). Kept cards are rewritten in his own words if he wants, and rest days and short Inspire moments draw from them first.
- **The reset** stays one tap away on every screen.
- **His Five Stones** stay in his bag, and Season mode offers an optional stone check on the first rest day of each month.
- **Lifetime totals** (Giants faced, Goliath reps, Resets) keep growing and never reset.
- **New seasons restart the engine.** A parent sets new season dates in Settings; the three moments start again with his playbook, his kept cards and his totals. No new content is needed from the parents.

## 4. Dates and schedule

Nothing is hard-coded. `content/config.json` supplies defaults; the parent Settings screen overrides them and saves to IndexedDB.

| Setting | Default | Notes |
| --- | --- | --- |
| `preseasonStart` | 2027-02-01 | Lock in and Reflect start showing on training days from this date |
| `gradingStart` | 2027-02-28 | Phase 2 Day 1 |
| `sessions` | Practices Tue, Thu, Sat; game Sun (placeholder, from `trainingDays` and `gameDay` in config) | The usual week: any number of practices and games, several on one day if needed, each with a day and an optional time |
| `defaultTipoff` | `"18:00"` | Used for a game with no time of its own; Reflect unlocks 2 hours later |
| `huddleFrom` | `"17:00"` | Sunday Huddle overlay appears after this time |
| `timezone` | Device local time | All dates are calendar dates (`YYYY-MM-DD`), never UTC timestamps |

### Schedule calculation

```
todayKey   = local calendar date, "YYYY-MM-DD"
if todayKey < gradingStart        → state "preseason"
else                              → state "season"  (Season mode; day type by weekday)

dayType(todayKey):
  if any game session on weekday and state == "season"               → "game"
  if any practice session on weekday and todayKey >= preseasonStart  → "training"
  else                                                               → "rest"
huddle overlay: weekday == "sun" and local time >= huddleFrom
```

`daysBetween` must work on calendar dates (parse `YYYY-MM-DD` into `Date.UTC(y, m-1, d)` and divide by 86,400,000), so daylight-saving changes and time zones never shift a day.

### Missed days

- The book has no dates, so no day of it can be missed. It opens where he left it.
- No streaks, no "missed" counts. Totals only go up ("Days done" = days read at least once).
- After 3+ days away, Home shows "Welcome back. Next play." once.
- A Lock in or Reflect that wasn't done simply disappears at the end of the day. It is never listed as missed.

### Reminders

If he turns them on, his phone gets push reminders before and after practices and games, on Sunday for the Huddle, and in the morning about his stones if he picks a time. They follow the habits stream only, never the book. Timing, wording and what the sender may know are in `docs/REMINDERS.md`.

## 5. Hard moments and parents

### SOS reset (one tap, no logging)

- The **Reset now** button sits at the bottom of Today, in thumb reach, above the tab bar, and is also in Stones. One tap opens the SOS screen in under 2 seconds with no questions.
- The SOS screen is dark and calm: the three step chips (Ball it up · Blow it out · Next), the breathing ring and one line of words. It plays the reset once and loops if left open. A Court · Desk (silent) switch changes the wording only; it starts on Court every time and is never saved.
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
First launch in a phone browser → Install (Home Screen steps; Not now → never asked again)
First launch → Welcome (what this is, private by default)
            → Parent setup (PIN, training days, game day)  [can be skipped; defaults apply]
            → Athlete setup (pick a name for himself in the app, reminder time note)
            → Today

Today (before the season)
  ├─ Chosen card (identity line)
  ├─ Yesterday's play card (if he read a day yesterday, first open of the day): Did it · Not yet
  ├─ Book card: "Day 5 · 3 min"  → Day page (stone spotlight, Today's play) → Stone moment (Days 1, 7, 14, 21, 24, 28) → Reset rep → Done ("Today's rep done") → Today
  ├─ Lock in card (training days from preseasonStart): "Before training · 3 min" → Lock in → Today
  ├─ Reflect card (training days, after practice): "After training · 2 min" → Reflect → Today (or → Rough day)
  ├─ Your book: next unread day, "n of 28 done" (a count, no streak), Pick any day
  ├─ Totals: Days done · Giants faced
  ├─ "Rough day?" link → Rough day
  ├─ Settings gear (asks for the parent PIN) → Settings
  ├─ Reset now (bottom, thumb reach; 1 tap, no questions) → SOS
  └─ Tabs: Today · Days · Videos · Stones · Journal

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
Videos → every clip by week, with its caption and virtue; tap to play in place
Days → 28 days by week; done, up next; open any day in any order
Stones → My 5 Stones (tap → stone detail; Change → My Stones editor) · Reset now · reset drill · play cards (Goliath, Next shot, Stuck question, Slipped step, his own) → play card · kept verse cards · lifetime totals
Journal → My Stones (his five, Edit → My Stones editor) · all entries, newest first (Write a line, Hear God Speak answers, Reflect best reps, thanks, yesterday's play, stone changes); filters All · Lion & bear · Kept cards · Stones; private
Settings (parent, PIN) → dates, training/game days, tip-off, car-ride card, Huddle, export/import, reset app, About (version and Bible attribution)
SOS → I'm good. Next play. (back) · Still rough → Rough day
Rough day → What's still true → I'll go find Mum or Dad · I'm OK for now → Today
Huddle → We talked → Today
```

### Routes

Hash-based (see ARCHITECTURE).

| Route | Screen |
| --- | --- |
| `#/install` | Put it on your Home Screen (before setup, phone browsers only) |
| `#/welcome` | Welcome |
| `#/setup/parent` | Parent setup |
| `#/setup/athlete` | Athlete setup |
| `#/` | Today (Phase 1 or Season mode; Welcome back shows here once) |
| `#/reminders` | Turn push reminders on or off, and the morning time |
| `#/day/:n` | Phase 1 day page (inspiration or scripture) |
| `#/day/:n/stones` | Stone moment for that day (intro, pick, check, season or carry) |
| `#/day/:n/reset` | Reset rep at the end of a session |
| `#/day/:n/done` | Done ("Today's rep done") |
| `#/rest/:date` | Season rest-day Hear God Speak page |
| `#/lockin/:kind` | Lock in, `kind` = `practice` \| `game` \| `test` |
| `#/reflect/:kind` | Reflect, `kind` = `practice` \| `game` |
| `#/sos` | SOS reset (no logging). `#/reset` redirects here |
| `#/rough` | Rough day routine |
| `#/huddle` | Sunday Huddle |
| `#/days` | Days list |
| `#/videos` | Video library |
| `#/stones` | Stones |
| `#/stones/drill` | Reset drill (counted reps) |
| `#/stones/play/:id` | Play card (built-in or his own) |
| `#/stones/stone/:id` | Stone detail (catalogue stone or his own) |
| `#/journal/stones` | My Stones editor (pick, change, write my own) |
| `#/journal` | Journal |
| `#/settings` | Parent settings (PIN) |
| `#/settings/car-ride` | Parent car-ride card |

### Screen list (matches the "Next Play app screens" mockup)

Welcome · Parent setup · Athlete setup · Welcome back · Today (Phase 1) · Inspired by Others day · Hear God Speak day · Reset rep · Done · Lock in · Play card (Goliath) · Reflect · Today (Season mode) · Days · Stones · Journal · Settings · SOS reset · Rough day · Parent car-ride card · Sunday Huddle.

New in the 22 Dec 2026 enhancements, not in the mockup (spec in `docs/DESIGN.md`): 22 Stones intro · 23 Stone detail · 24 My Stones editor · 25 Stone check.

## 7. Page templates

All Inspire day pages follow the **SMILE AT THE GIANT** mockup: same order, tone and spacing. Full layout specs are in `docs/DESIGN.md`.

### Inspired by Others (`inspiration`)

1. Top bar: back button · "Needs internet" pill (only shown when offline or when the clip is not yet reviewed, as "Clip coming soon")
2. Kicker: `Inspired by Others · Day 5 · 3 min`
3. Title (condensed caps): e.g. `SMILE AT THE GIANT`
4. Video tile (16:9, dark court graphic, play button, "YouTube · tap to play"). Tap loads the privacy-enhanced player in place
5. Clip title (bold) + one or two sentence story
6. Question card: "After the miss, what did he do next?" with two tap answers
7. Truth card (blue): a "Chosen" line, a short BSB excerpt of the verse in italics, and the reference with `· BSB`, with **Keep card**
8. Stone spotlight chip: `TODAY'S STONE · BRAVE`, one God's way line, tap → stone detail (not on Day 1, which has the stones intro instead)
9. **Today's play** card: Say it · Thank (optional field) · Do it
10. Buttons: **Write a line** (opens a one-line journal sheet) · **Next play** (primary → stone moment if any, else reset rep)

If `clip` is `null`, or `reviewed` is false, the video tile shows "Clip coming soon" and the story carries the day. (In this pack every clip day has a clip; all of them are reviewed.)

### Hear God Speak (`scripture`)

1. Top bar: back button
2. Kicker: `Hear God Speak · Day 6 · 2 min`
3. Title (condensed caps)
4. Verse card (white, large text): the full BSB text, then the reference and `· BSB`, and **Keep card**
5. "In plain words" line
6. Optional truth card (`truth`, Days 12, 13, 18, 19, 25 and 28): our line plus a second BSB verse
6a. Devotion days only (`reading` present: Days 13, 19, 25): a **Read it slowly** section with the 2-4 short paragraphs, placed between the plain words and the truth card, and a **Pray** card with the `prayer` text after the quick taps. Kicker reads `Hear God Speak · Devotion · Day 13 · 4 min`
7. Prompt (one question)
8. Three quick-tap answers, plus a text box "Or say it in your own words"
9. Stone spotlight chip (when `stoneId` is set)
10. **Today's play** card: Say it · Thank · Do it
11. Buttons: **Save** (secondary) · **Next play** (primary → stone moment if any, else reset rep)

### Lock in

1. Top bar: close button · context pill ("Training at 5:30 pm" or "Tip-off in 52 min")
2. Kicker: `Lock in · Before training · 3 min` (or `Before the game · 9 min`, `Before the test · 2 min`)
3. Title: `LOCK IN`
4. Step 1 card, expanded: **My Job / Not My Job** (process anchor, pick one controllable from chips, one selected, "Write my own")
4a. Optional step, only once he has stones: **Take a stone** (his five as chips; choosing one shows its God's way line)
5. Step 2 card: **Goliath-rep target** (− number +, 1–5)
6. Step 3 card: **My play card** (title + I SAY line; tap opens the card; "Swap")
7. Game only: Step 4 imagery (2 min) and Step 5 "The battle is the LORD's"
8. Last step: **One reset rep** (Ball · Blow · Next; desk wording before a test)
9. Primary button: **Lock in. Go play.** → Today

### Reflect

1. Top bar: close button · kicker `Reflect · After training · 2 min`
2. Title: `WHAT I CONTROLLED`
3. **How did it go?** Good · OK · Rough one (Rough one → rough day routine)
4. **My controllable**: did I do it? Yes · Some · Not today
5. **Goliath reps**: − number + with "Target 3" beside it
6. **2-minute stop**, three optional private lines, then close the app: one thing I controlled well (saved as Lion & bear), one piece of free data (plain facts), one truth that didn't change (chips or his own words)
7. Breath prayer card: "Breathe in: *I am chosen.* Breathe out: *The battle is yours.*"
8. Primary button: **Done. Next play.** → Today

### Scripture text

- **Translation:** the Berean Standard Bible (BSB) everywhere. It was dedicated to the public domain on 30 April 2023, so the exact text can live in this public repo. Do not mix in other translations; most modern ones (NIV, ESV, NLT, The Message) are copyrighted.
- **Where the text lives:** only in `content/*.json` (`verse.text` on Hear God Speak pages and rest days, `verseText` on truth, game-day and stone cards). Components never contain verse text.
- **Say it lines:** a day's `sayIt` with a `verseRef` is Scripture. Its `text` must be an exact substring of that reference's BSB text in the same file, and it is shown in curly quotes with `{verseRef} · BSB`. A `sayIt` without `verseRef` is our words: no quotes, no reference.
- **David moments on stones** (`david.ref`) are pointers only, like `refs` on Chosen lines: printed small, no verse text, no quotation marks.
- **Exact wording:** text is copied character for character from the BSB, including its curly quotes and capitalised LORD. Multi-verse passages are the verses joined with a single space. Psalm headings are not shown; where a verse starts with one, the card uses an excerpt.
- **Excerpts:** a card may show `excerpt` / `verseExcerpt` instead of the whole passage. It must be an exact substring of the BSB text (checked by `npm run content:check`). Show `…` before it when words come before it in the passage, and after it when words (not just punctuation) follow.
- **Labels:** every verse shows its reference and `· BSB`.
- **Attribution:** Settings has an **About** row that shows the app version and this line: "Scripture quotations are from the Berean Standard Bible (BSB). The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain." The text is in `content/config.json` (`scripture.attribution`).
- **Missing text:** if a verse ever has no text, the card shows "Open your Bible to {ref}." and `content:check` fails the build.
- **Own words:** kept cards he rewrites in his own words are labelled "My words" and are never shown as a quotation.

## 8. Out of scope for v1

Accounts, cloud sync, notifications to parents, parent dashboards, social features (including sending messages or summaries to parents), analytics, Apple Watch, voice notes (planned for v2), and anything used **during** games or practices (Lock in and Reflect are before and after only).
