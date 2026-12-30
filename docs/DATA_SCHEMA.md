# Data schema

Two kinds of data:
1. **Content** (in the repo, `content/*.json`): public, reviewed by the parents, bundled at build time.
2. **User data** (IndexedDB on the device only): settings, totals, progress, routines, journal, kept cards, his own plays and his Five Stones. Never committed, never sent anywhere.

## 1. Content

### Scripture fields (all files)

All verse text is the **Berean Standard Bible (BSB)**, copied exactly. Two shapes are used:

```ts
// Full verse card (Hear God Speak days, Season rest days)
{ ref: "2 Timothy 1:7", translation: "BSB", text: "For God has not given us a spirit of fear, but of power, love, and self-control.", excerpt?: "..." }

// Card with our own words plus a verse (truth cards, game-day cards, rough-day cards, battle card)
{ text: "Fear gets a voice, not a vote. Ball it up, blow it out, next.", verseRef: "2 Timothy 1:7", translation: "BSB",
  verseText: "For God has not given us a spirit of fear, but of power, love, and self-control.", verseExcerpt?: "..." }
```

- `text` / `verseText` is the whole passage, verses joined by one space.
- `excerpt` / `verseExcerpt` is optional and must be an exact substring of the passage. Cards show the excerpt when present (with `…` where words are cut, SPEC §7), otherwise the whole passage.
- `refs` (Chosen lines) and `verseRef` on play cards are **pointers only**: printed small under our own words, with no verse text and no quotation marks.

### `content/config.json`

```json
{
  "appName": "NEXT PLAY",
  "contentVersion": "2026-12-21",
  "anchors": { "preseasonStart": "2027-02-01", "gradingStart": "2027-02-28" },
  "defaults": {
    "trainingDays": ["tue", "thu", "sat"],
    "gameDay": "sun",
    "defaultTipoff": "18:00",
    "postGameUnlockHours": 2,
    "huddleDay": "sun",
    "huddleFrom": "17:00",
    "welcomeBackAfterDays": 3
  },
  "reminders": { "senderUrl": null, "beforeMinutes": 60, "practiceMinutes": 120, "untimedAt": "07:30", "quietFrom": "21:30", "quietUntil": "06:00" },
  "resetCue": { "id": "ball-blow-next", "name": "Ball it up · Blow it out · Next", "short": "Ball · Blow · Next", "seconds": 30, "steps": ["(ball, blow, next; see file)"], "fistsCue": "Fists? Ball it up.", "coachingPoints": ["..."], "contexts": { "court": "{ label, scenario, steps[3] }", "desk": "same shape" } },
  "scienceNotes": ["{ id, title, body }: the closed \"Why this works\" notes"],
  "copy": { "welcomeBack": "Welcome back. Next play.", "...": "..." },
  "playCards": ["(Goliath, Next shot, Stuck question, Slipped step; see file)"],
  "scripture": { "translation": "BSB", "attribution": "...", "fallbackWhenTextMissing": "Open your Bible to {ref}." },
  "video": { "host": "https://www.youtube-nocookie.com/embed/", "onlyReviewed": true, "loadOnTap": true },
  "scenes": { "images": { "chosen": { "file": "chosen.webp", "alt": "...", "position": "50% 70%" } }, "screens": { "today": "chosen" }, "weeks": { "chosen": { "banner": "chosen", "videos": ["getup", "chosen"] } }, "videoPositions": ["50% 50%"] }
}
```

`scenes` says which image each screen, week banner and clip uses. `content:check` fails when a file is missing from `public/scenes/`.

The 28-day book has no dates. `anchors` drive the habits stream only (SPEC §2, Two streams).

### `content/phase1.json`

28 days. The day type comes from each entry, not from odd/even: 11 `inspiration` days (1, 3, 5, 7, 9, 11, 15, 17, 21, 23, 27) and 17 `scripture` days (every even day, plus the Bible devotions on 13, 19 and 25). Devotion days carry `devotion: true`, `reading` (2-4 paragraphs) and `prayer`. Every day has `stoneId` (spotlight stone or `null`), `stoneMoment` (`intro | pick | check | season | carry | null`), `sayIt` (`{ text, verseRef? }`) and `doIt` (one action, max 140 characters). `habit` holds the Catch · Swap · Thank · Next steps; `weeks[]` adds `david` and `stonesGoal`. See the Zod schema below.

### `content/stones.json` (new, 22 Dec 2026)

`maxStones` (5), `minStones` (1), `anchorKinds` (labels for `feelings | circumstances | failing | others`), `intro` (title, lines, `pointer`, `anchorCard`, `rockCard`, button), `moments` (`pick`, `check14`, `check21`, `season`, `carry`, `seasonCheck`, `lockIn`), `custom` (limits and hints for his own stones) and `stones[]` (12). See `docs/STONES.md`.

### `content/phase2.json` (Season mode, active in v1)

`status: "active"`, `dayTypes` (which moments each day type shows), `shortInspire`, `restDays[]` (12 Hear God Speak pages: `id`, `title`, `verse`, `plainWords`, `prompt`, `quickTaps`), `gameDayCards[]` (8 cards), `huddleQuestions[]` (12) and `rotation` notes.

### `content/moments.json`

`chosenLines[]`, `controllables[]`, `processCues` (`courtAnchor`, `schoolAnchor`, `rotating[]`), `lockIn` (`practice` / `game` / `test` step lists, `target` range, `notMyJob`, `imagery` scenes, `battleCard`), `reflect` (choices, target lines, `stoppingPoint`, breath prayer), `sos`, `roughDay` (feelings, `truthCards[]`, `helpline`), `carRide`, `welcomeBack`, `install` (Home Screen steps per platform), `welcome` (first-launch copy: purpose, Chosen line, four `routine` steps, reset, privacy).

### Zod schema (`src/content/schema.ts`)

```ts
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const hhmm = z.string().regex(/^\d{2}:\d{2}$/);
const weekday = z.enum(['mon','tue','wed','thu','fri','sat','sun']);
const BSB = z.literal('BSB');

export const Clip = z.object({
  youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  sourceTitle: z.string(),          // the video's title on YouTube, for parent review
  speaker: z.string(),
  startSeconds: z.number().int().min(0).default(0),
  endSeconds: z.number().int().positive().nullable().default(null),
  reviewed: z.boolean(),            // only true clips are embedded
  reviewNote: z.string().optional(),
  durationSeconds: z.number().int().positive().optional() // length badge; hidden when missing
});

export const Verse = z.object({
  ref: z.string(),                  // "1 Samuel 16:7"
  translation: BSB,
  text: z.string().min(1),
  excerpt: z.string().optional()    // exact substring of text
}).refine(v => !v.excerpt || v.text.includes(v.excerpt), 'excerpt must be an exact substring');

export const VerseCard = z.object({
  text: z.string(),                 // our own words
  verseRef: z.string(),
  translation: BSB,
  verseText: z.string().min(1),
  verseExcerpt: z.string().optional()
}).refine(c => !c.verseExcerpt || c.verseText.includes(c.verseExcerpt), 'verseExcerpt must be an exact substring');

export const Option = z.object({ id: z.string(), text: z.string() });

export const SayIt = z.object({
  text: z.string().min(1).max(100),
  verseRef: z.string().optional()   // set = Scripture: text must be an exact substring of that ref's BSB text (content:check)
});

const StoneId = z.enum(['brave','thankful','joyful','neverQuit','humble','teamFirst','selfControl','honest','forgiving','workForGod','trustGod','respect']);

const DayBase = z.object({
  day: z.number().int().min(1),
  week: z.number().int().min(1),
  theme: z.enum(['chosen','giants','getup','battle']),
  kicker: z.string(),
  title: z.string().max(28),
  minutes: z.number().int().min(1).max(10),
  reset: z.literal('ball-blow-next'),
  stoneId: StoneId.nullable(),
  stoneMoment: z.enum(['intro','pick','check','season','carry']).nullable(),
  sayIt: SayIt,
  doIt: z.string().min(1).max(140)
});

export const InspirationDay = DayBase.extend({
  type: z.literal('inspiration'),
  clip: Clip.nullable(),            // null or reviewed:false → "Clip coming soon"
  clipTitle: z.string(),
  story: z.string().max(220),
  virtue: z.object({ name: z.string().max(20), line: z.string().max(100) }).optional(), // for Videos; exactly when stoneId is null
  question: z.object({ prompt: z.string(), options: z.array(Option).length(2), answer: z.string() }), // answer = an option id
  truth: VerseCard,
  journalPrompt: z.string()
});

export const ScriptureDay = DayBase.extend({
  type: z.literal('scripture'),
  verse: Verse,
  plainWords: z.string().max(160),
  prompt: z.string(),
  quickTaps: z.array(z.string()).length(3),
  truth: VerseCard.optional(),      // Days 12, 13, 18, 19, 25, 28: a second verse under the plain words
  devotion: z.boolean().optional(), // Bible devotion days (13, 19, 25): kicker adds "Devotion"
  reading: z.array(z.string().min(1).max(320)).min(2).max(4).optional(), // our words; any quote inside is exact BSB
  prayer: z.string().min(1).max(220).optional()
}).refine(d => !d.devotion || (d.reading && d.prayer), 'a devotion day needs reading and prayer');

// ScriptureDay uses .refine(), so build the union with z.union (or move the refine into Phase1's superRefine)
export const Day = z.union([InspirationDay, ScriptureDay]);

export const Phase1 = z.object({
  id: z.literal('phase1'),
  name: z.string(),
  lengthDays: z.number().int().min(7).max(60),
  translation: BSB,
  about: z.string(),
  habit: z.object({ name: z.string(), steps: z.array(z.object({ id: z.enum(['catch','swap','thank','next']), label: z.string(), line: z.string() })).length(4) }),
  weeks: z.array(z.object({ week: z.number(), theme: z.string(), title: z.string(), david: z.string(), bigIdea: z.string(), stonesGoal: z.string() })).length(4),
  days: z.array(Day)
}).superRefine((p, ctx) => {
  // exactly one entry per day 1..lengthDays (no odd/even type rule; the type is per day)
});

export const RestDay = z.object({
  id: z.string(), title: z.string().max(28), verse: Verse,
  plainWords: z.string().max(160), prompt: z.string(), quickTaps: z.array(z.string()).length(3)
});

export const Phase2 = z.object({
  id: z.literal('phase2'),
  name: z.string(),
  status: z.literal('active'),
  translation: BSB,
  dayTypes: z.record(z.enum(['training','game','rest','huddle']),
    z.object({ title: z.string(), moments: z.array(z.string()), minutes: z.number(), steps: z.array(z.string()) })),
  shortInspire: z.object({ minutes: z.number(), source: z.literal('keptCardsFirst'), fallbackCards: z.string(), note: z.string() }),
  restDays: z.array(RestDay).min(7),
  gameDayCards: z.array(VerseCard.and(z.object({ id: z.string() }))).min(4),
  huddleQuestions: z.array(z.string()).min(8),
  rotation: z.record(z.string())
});

export const PlayCard = z.object({
  id: z.string(), name: z.string(), number: z.string(), subtitle: z.string(),
  if: z.string(), say: z.string(), do: z.array(z.string()).min(1).max(4),
  truth: z.string(), verseRef: z.string(),            // pointer only
  countsAs: z.enum(['goliath','giant']), usedFor: z.array(z.enum(['practice','game','test']))
});
export const Anchor = z.object({
  kind: z.enum(['feelings','circumstances','failing','others']),
  when: z.string(), insteadOf: z.string(), godsWay: z.string()
});

export const Stone = z.object({
  id: StoneId,
  name: z.string().max(16),
  line: z.string().max(90),
  truth: VerseCard,
  david: z.object({ text: z.string(), ref: z.string() }),   // ref is a pointer only
  anchors: z.array(Anchor).length(4)                         // one of each kind, in the order feelings, circumstances, failing, others
});

export const Stones = z.object({
  id: z.literal('stones'),
  translation: BSB,
  maxStones: z.literal(5),
  minStones: z.literal(1),
  anchorKinds: z.record(z.string()),
  intro: z.object({ title: z.string(), lines: z.array(z.string()), pointer: z.string(), anchorCard: VerseCard, rockCard: VerseCard, button: z.string() }),
  moments: z.record(z.any()),       // write exact shapes for pick, check14, check21, season, carry, seasonCheck, lockIn to match the file
  custom: z.object({ nameMax: z.number(), godsWayMax: z.number(), nameHint: z.string(), godsWayHint: z.string(), label: z.string() }),
  stones: z.array(Stone).length(12)
});
// Phase 1 superRefine also checks: every stoneId exists in stones.json; stoneMoment is 'intro' on Day 1, 'pick' on 7,
// 'check' on 14 and 21, 'season' on 24, 'carry' on 28, and null elsewhere.

// Moments: write schemas for chosenLines, controllables, lockIn, reflect, sos, roughDay (truthCards: VerseCard[]), carRide, welcomeBack, welcome, install
// to match content/moments.json exactly.
```

## 2. User data (Dexie, database `nextplay`, version 2)

Version 1 had every table below except `myStones`. Version 2 adds `myStones` with a plain `db.version(2).stores({...})` upgrade; no existing data changes.

```ts
db.version(2).stores({
  settings:   'key',                          // key-value
  totals:     'key',                          // 'giants' | 'goliath' | 'resets'  → { key, value }
  progress:   'dayKey, firstOpenedAt',        // one row per opened Phase 1 day (= Days done)
  routines:   '++id, date, moment, kind',     // Lock in and Reflect records
  journal:    '++id, dayKey, date, createdAt, type, lionBear',
  keptCards:  '++id, sourceId, keptAt',
  plays:      '++id, createdAt',              // his own play cards
  myStones:   'slot',                         // his Five Stones, slots 1-5
  rotation:   'key'                           // rest-day / game-card / huddle indexes, "We talked" weeks
});
```

### `settings` (key → value)

| key | type | example |
| --- | --- | --- |
| `preseasonStart` | ISO date | `"2027-02-01"` |
| `gradingStart` | ISO date | `"2027-02-28"` |
| `sessions` | `{ id, kind: 'practice' \| 'game', day, time? }[]` | the usual week, no limit; `[{ "id": "game-sun", "kind": "game", "day": "sun", "time": "15:00" }]` |
| `trainingDays`, `gameDay` | weekday[], weekday | older versions only: read to build `sessions` until it is saved |
| `defaultTipoff` | HH:MM | `"18:00"` |
| `huddleFrom` | HH:MM | `"17:00"` |
| `athleteName` | string | chosen by the athlete; stays on device |
| `inspireTime` | HH:MM | `"06:45"`; morning reminder, empty for none |
| `remindersAsked` | boolean | he answered the reminders row once, so Today stops offering it |
| `remindersSent` | string | what the sender was last told, while reminders are on; never exported or imported |
| `parentPinHash` | string | `sha256(salt + pin)` |
| `installAsked` | boolean | he answered the Home Screen prompt once (either way), so it isn't shown again |
| `onboarded` | boolean | `true` |
| `lastOpenedDate` | ISO date | used for "Welcome back" |
| `welcomeBackShownFor` | ISO date | so it shows once per return |
| `starredStones` | StoneId[] | stones he starred before picking (Day 1-7) |
| `stonesStatus` | `'none' \| 'draft' \| 'carried'` | `draft` after the first save, `carried` after Day 28's moment |
| `yesterdayPlayShownFor` | ISO date | so the Yesterday's play card shows once a day |
| `seasonStoneCheckMonth` | `YYYY-MM` | the month the Season stone check card was last shown |

### `totals`

| key | Meaning | Written by |
| --- | --- | --- |
| `giants` | Giants faced: reps logged in Reflect + "+1" on any play card | `totals.addGiants()` |
| `goliath` | Goliath reps (subset of giants) | `totals.addGiants(n, { goliath: true })` |
| `resets` | Reset reps finished in sessions, Lock in and the drill | `totals.addReset()` |

Days done is the row count of `progress`. Totals only go up; there is no subtract, and SOS never writes.

### `progress`

```ts
{ dayKey: 'p1-05', firstOpenedAt: '2027-02-04T07:12:00+08:00', completedResetAt?: string }
```

`firstOpenedAt` is when he first read the day through to Today's play. Looking at its first pages saves nothing.

### `routines`

```ts
{
  id?: number,
  date: '2027-02-02',                    // local calendar date
  moment: 'lockIn' | 'reflect',
  kind: 'practice' | 'game' | 'test',
  sessionId?: string,                    // which of the day's practices or games (sessions[].id)
  controllable?: string,                 // one, from the list or his own words
  target?: number,                       // 1–5
  playCardId?: string,
  tipoff?: 'HH:MM',                      // game Lock in only
  howDidItGo?: 'good' | 'ok' | 'rough',  // 'rough' → no other Reflect fields are saved
  didIt?: 'yes' | 'some' | 'notToday',
  repsLogged?: number,
  createdAt: string
}
```
A Lock in or Reflect that wasn't done has no row. Nothing lists missed routines.

### `journal`

```ts
{
  id?: number,
  dayKey: 'p1-06' | 'rest-2027-03-03' | 'free',
  date: '2027-02-05',
  type: 'scripture' | 'inspiration' | 'reflect' | 'rest' | 'free' | 'thanks' | 'play' | 'stones',
  prompt: string,
  choice?: string,
  text?: string,              // max 2,000 chars
  lionBear: boolean,          // Reflect best reps are tagged true (its "Free data: …" and "Truth: …" lines are false); he can tag any entry
  createdAt: string, updatedAt: string
}
```
The rough day "Name it" choice is saved only if he taps Save, as a `free` entry. `thanks` = the Thank field on Today's play (only if typed). `play` = "Did it" on the Yesterday's play card (Not yet saves nothing). `stones` = a stone pick or change, written automatically with a plain summary in `text`.

### `myStones` (his Five Stones)

```ts
{ slot: 1 | 2 | 3 | 4 | 5,
  source: 'catalogue' | 'custom',
  stoneId?: StoneId,                 // when source is 'catalogue'
  name?: string,                     // when 'custom', max 24
  godsWay?: string,                  // when 'custom', max 120
  focus?: boolean,                   // the one he'll need most (Day 24); at most one row true
  chosenAt: string, updatedAt: string }
```
At least 1 and at most 5 rows once he has picked. Deleting a stone removes its row; slots are renumbered. Nothing here is ever scored or counted.

### `keptCards`

```ts
{ id?: number, sourceId: 'p1-20' | 'game-03' | 'rough-02', verseRef: string, translation: 'BSB',
  verseText: string, ownWords?: string, keptAt: string }
```
`ownWords` is shown labelled "My words", never as a quotation.

### `plays` (his own play cards)

```ts
{ id?: number, name: string, if: string, say: string, do: string[], countsAs: 'giant' | 'goliath', createdAt: string }
```

### Backup file

```json
{ "app": "nextplay", "schema": 2, "exportedAt": "...", "settings": {}, "totals": [], "progress": [], "routines": [], "journal": [], "keptCards": [], "plays": [], "myStones": [], "rotation": [] }
```
Exclude `parentPinHash` from exports. Import replaces everything after a confirm step. Importing a `schema: 1` file works and leaves `myStones` empty.
