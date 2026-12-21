# NEXT PLAY: Product Specification

## 1. Product overview

NEXT PLAY is a private daily companion for a 13-year-old basketball player. It trains one habit above all: responding to a giant (a bigger opponent, a missed shot, a hard task) by stepping in instead of shrinking back. It does this through short daily sessions that combine:

- **Identity before performance.** Every session starts from "Chosen": the athlete's worth is settled before he plays.
- **The David and Goliath story** as the app's core language (Chosen, Giants, Stones, Lion & bear).
- **One physical reset**, drilled until automatic: **Ball it up · Blow it out · Next**.
- **Real stories** of athletes who were overlooked, undersized or failed, and kept going.
- **Scripture and light journalling.**

The app is a static PWA on GitHub Pages. It has no accounts, no server and no analytics. All personal data stays in the browser on the athlete's phone.

### Users

| User | Needs |
| --- | --- |
| Athlete (13) | A 2–4 minute daily session; a reset he can do anywhere; private journalling; no guilt for missed days |
| Parents (admin) | Set the start date and season days; preview any day; know content is safe; never read his journal |

### Core vocabulary (use consistently in UI copy)

| Word | Meaning | Where it appears |
| --- | --- | --- |
| Chosen | Worth is settled before performance | Opening line of every session |
| Giant | Anything that feels too big, on or off the court | Titles, prompts, "Giants faced" total |
| Goliath | Bigger, stronger or older opponent | Play card, prompts |
| Stones | The athlete's plays and tools | Navigation tab "Stones" |
| Lion & bear | Proof from his own past that he can face giants | Journal history ("Lion & bear") |
| Slingshot | What Phase 1 builds | Phase 1 name |
| The battle is the LORD's | Effort is his; outcomes are God's | Truth cards, game day |

**Theology guardrail:** never link faith to results. No "trust God and you'll win". A giant faced is a win whatever the score.

## 2. Phases

### Phase 1: BUILDING YOUR SLINGSHOT (28 days)

**Recommended length: 28 days (4 weeks).**

Why 28 days:
- Structured mental-skills programmes for athletes and evidence-based mindfulness courses (for example 8-week MBSR) typically run 4–8 weeks; 4 is the shortest length that allows a week each for four distinct themes.
- Brief, well-designed mindset interventions can shift how teenagers appraise stress (Yeager et al., 2022, *Nature*), so the content does not need to be long; repetition matters more.
- Habits keep strengthening well beyond a month (median about 66 days to automaticity in Lally et al., 2010). Phase 1 lays the foundation and Phase 2 keeps the same daily habit going, which takes the total past 66 days.
- Engagement with wellbeing apps drops off after a few weeks, so a clear finish line (Day 28) helps.
- With the default start, the 28 days run exactly alongside February pre-season training (3x weekly), so the athlete can use the reset in real sessions, and Day 28 lands on the eve of the first grading game.

Alternative: a 40-day version (Goliath taunted Israel for 40 days, 1 Samuel 17:16) is supported by the schema (`lengthDays`) but needs 12 more days of content. Ship 28 first.

**Weekly themes**

| Week | Days | Theme | Big idea |
| --- | --- | --- | --- |
| 1 | 1–7 | CHOSEN | God picked the youngest and smallest. Worth before work. |
| 2 | 8–14 | GIANTS | Name your giant. Fear is real; it doesn't get the last word. |
| 3 | 15–21 | STONES | Prepare: the lion and the bear, your own tools, the reset. |
| 4 | 22–28 | THE BATTLE IS THE LORD'S | Step out. Effort is yours, the outcome is God's. |

**Two alternating day types**

| Type | Days | Purpose |
| --- | --- | --- |
| `inspiration`: "Inspired by Others" | Odd days (1, 3 … 27): 14 days | A real story on video, a "what did they do next?" question, a truth card |
| `scripture`: "Let God Speak" | Even days (2, 4 … 28): 14 days | A verse, a plain-words line, one prompt, a quick journal |

Every session ends with one **Ball it up · Blow it out · Next** rep (about 30 seconds).

### Phase 2: SEASON / GAME MODE (roadmap)

Begins automatically on `gradingStart` (default Sunday 28 February 2027). Day content is chosen by **weekday type** instead of a numbered sequence:

| Day type | When | Session |
| --- | --- | --- |
| `training` | Configured training days (3 per week) | **Lock in** (pre-practice, 2–3 min): pick one controllable plus a Goliath-rep target. After practice: 2-minute reflection |
| `game` | Configured game day (default Sunday) | **Lock in** pre-game (8–10 min); post-game reflection unlocked 2 hours after tip-off |
| `rest` | All other days | A "Let God Speak" page (reuses Phase 1 scripture template) |
| `huddle` | Sunday evening (overlay) | One family conversation question, answered face to face |

Phase 2 is a placeholder in v1: show the home screen in "Season mode" with the day type and a "Coming soon" card, and keep Phase 1 days available to revisit.

## 3. Configurable start date

Nothing is hard-coded. `content/config.json` supplies defaults; the parent Settings screen overrides them and saves to IndexedDB.

| Setting | Default | Notes |
| --- | --- | --- |
| `phase1Start` | `gradingStart − lengthDays` = 2027-01-31 | Any date. Changing it recalculates everything |
| `preseasonStart` | 2027-02-01 | Shown on the timeline only |
| `gradingStart` | 2027-02-28 | Phase 2 Day 1 |
| `trainingDays` | `["tue","thu","sat"]` (placeholder) | Parents set the real 3 days |
| `gameDay` | `"sun"` | |
| `timezone` | Device local time | All dates are calendar dates (`YYYY-MM-DD`), never UTC timestamps |

### Schedule calculation

```
todayKey   = local calendar date, "YYYY-MM-DD"
dayNumber  = daysBetween(phase1Start, todayKey) + 1      // date-only arithmetic

if todayKey < phase1Start         → state "before"  (countdown; Day 1 preview allowed)
else if dayNumber <= lengthDays   → state "phase1"  (today's session = day dayNumber)
else if todayKey < gradingStart   → state "gap"     (Phase 1 complete; any day can be replayed)
else                              → state "phase2"  (Season mode; day type by weekday)
```

`daysBetween` must work on calendar dates (parse `YYYY-MM-DD` into `Date.UTC(y, m-1, d)` and divide by 86,400,000), so daylight-saving changes and time zones never shift a day.

### Missed days

- Today's session is always the calendar day. There is no catch-up pressure.
- Every unlocked earlier day is in the **Days** list and can be opened at any time.
- Future days are locked, except in parent Preview mode.
- No streaks, no "missed" counts. Totals only go up ("Stones gathered" = days opened at least once).
- After 3+ days away, Home shows "Welcome back. Next play." once.

## 4. UX flow

```
First launch → Welcome (what this is, private by default)
            → Parent setup (PIN, start date, training days, game day)  [can be skipped; defaults apply]
            → Athlete setup (pick a name for himself in the app, reminder time note)
            → Home

Home (Today)
  ├─ Chosen card (identity line)
  ├─ Today's session card: "Day 5 of 28 · Inspired by Others · 3 min" → Session
  ├─ "Reset now" (Ball · Blow · Next, 1 tap, no questions) → Reset
  ├─ Phase progress: 28 small stones, opened days filled (no streak)
  └─ Tabs: Today · Days · Stones · Journal

Session (inspiration or scripture page) → Next play → Reset rep (30 s) → Done ("Stone gathered")
Days → list of 28 days by week; locked/unlocked; open any unlocked day
Stones → the reset drill + play cards (Goliath, Next shot) + Lion & bear notes
Journal → all entries, newest first; private; export/import backup
Settings (parent, PIN) → dates, training/game days, preview any day, export/import, reset app
```

Routes (hash-based, see ARCHITECTURE): `#/`, `#/day/:n`, `#/days`, `#/stones`, `#/reset`, `#/journal`, `#/settings`, `#/welcome`.

## 5. Page templates

Both day types follow the **SMILE AT THE GIANT** mockup: same order, tone and spacing. Full layout specs are in `docs/DESIGN.md`.

### Inspired by Others (`inspiration`)

1. Top bar: back button · "Needs internet" pill (only shown when offline or when the clip is not yet reviewed, as "Clip coming soon")
2. Kicker: `Inspired by Others · Day 5 · 3 min`
3. Title (condensed caps): e.g. `SMILE AT THE GIANT`
4. Video tile (16:9, dark court graphic, play button, "YouTube · tap to play"). Tap loads the privacy-enhanced player in place
5. Clip title (bold) + one or two sentence story
6. Question card: "After the miss, what did he do next?" with two tap answers
7. Truth card (blue): a "Chosen" line + verse reference
8. Buttons: **Write a line** (opens a one-line journal sheet) · **Next play** (primary → reset rep)

### Let God Speak (`scripture`)

1. Top bar: back button
2. Kicker: `Let God Speak · Day 6 · 2 min`
3. Title (condensed caps)
4. Verse card (white, large text) with reference and translation
5. "In plain words" line
6. Prompt (one question)
7. Three quick-tap answers, plus a text box "Or say it in your own words"
8. Buttons: **Save** (secondary) · **Next play** (primary → reset rep)

## 6. Out of scope for v1

Accounts, cloud sync, push notifications (use an iPhone Shortcuts automation instead), parent dashboards, social features, analytics, Apple Watch, voice notes (planned for v2), and anything used during games or practices.
