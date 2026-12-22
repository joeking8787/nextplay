# Data schema

Two kinds of data:
1. **Content** (in the repo, `content/*.json`): public, reviewed by the parents, bundled at build time.
2. **User data** (IndexedDB on the device only): settings, totals, progress, routines, journal, kept cards and his own plays. Never committed, never sent anywhere.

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
    "phase1StartStrategy": "gradingStartMinusLength",
    "phase1Start": null,
    "trainingDays": ["tue", "thu", "sat"],
    "gameDay": "sun",
    "defaultTipoff": "18:00",
    "postGameUnlockHours": 2,
    "huddleDay": "sun",
    "huddleFrom": "17:00",
    "huddleFromPhase1Day": 7,
    "welcomeBackAfterDays": 3
  },
  "resetCue": { "id": "ball-blow-next", "name": "Ball it up · Blow it out · Next", "short": "Ball · Blow · Next", "seconds": 30, "steps": ["(ball, blow, next; see file)"], "fistsCue": "Fists? Ball it up.", "coachingPoints": ["..."] },
  "copy": { "welcomeBack": "Welcome back. Next play.", "...": "..." },
  "playCards": ["(Goliath, Next shot, Stuck question; see file)"],
  "scripture": { "translation": "BSB", "attribution": "...", "fallbackWhenTextMissing": "Open your Bible to {ref}." },
  "video": { "host": "https://www.youtube-nocookie.com/embed/", "onlyReviewed": true, "loadOnTap": true }
}
```

`phase1Start: null` with strategy `gradingStartMinusLength` means default start = `gradingStart − phase1.lengthDays` (2027-01-31 for 28 days).

### `content/phase1.json`

28 days. Odd days `inspiration`, even days `scripture`. See the Zod schema below.

### `content/phase2.json` (Season mode, active in v1)

`status: "active"`, `dayTypes` (which moments each day type shows), `shortInspire`, `restDays[]` (12 Hear God Speak pages: `id`, `title`, `verse`, `plainWords`, `prompt`, `quickTaps`), `gameDayCards[]` (8 cards), `huddleQuestions[]` (12) and `rotation` notes.

### `content/moments.json`

`chosenLines[]`, `controllables[]`, `lockIn` (`practice` / `game` / `test` step lists, `target` range, `imagery` scenes, `battleCard`), `reflect` (choices, target lines, breath prayer), `sos`, `roughDay` (feelings, `truthCards[]`), `carRide`, `welcomeBack`.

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
  format: z.enum(['wide', 'short']).default('wide'), // 'short' = 9:16 YouTube Short
  startSeconds: z.number().int().min(0).default(0),
  endSeconds: z.number().int().positive().nullable().default(null),
  reviewed: z.boolean(),            // only true clips are embedded
  reviewNote: z.string().optional()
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

const DayBase = z.object({
  day: z.number().int().min(1),
  week: z.number().int().min(1),
  theme: z.enum(['chosen','giants','stones','battle']),
  kicker: z.string(),
  title: z.string().max(28),
  minutes: z.number().int().min(1).max(10),
  reset: z.literal('ball-blow-next')
});

export const InspirationDay = DayBase.extend({
  type: z.literal('inspiration'),
  clip: Clip,
  clipTitle: z.string(),
  story: z.string().max(220),
  question: z.object({ prompt: z.string(), options: z.array(Option).length(2) }),
  remember: z.object({ prompt: z.string(), words: z.array(z.string()).min(2).max(6) }).optional(), // key words from earlier days
  truth: VerseCard,
  journalPrompt: z.string()
});

export const ScriptureDay = DayBase.extend({
  type: z.literal('scripture'),
  verse: Verse,
  plainWords: z.string().max(160),
  prompt: z.string(),
  quickTaps: z.array(z.string()).length(3)
});

export const Day = z.discriminatedUnion('type', [InspirationDay, ScriptureDay]);

export const Phase1 = z.object({
  id: z.literal('phase1'),
  name: z.string(),
  lengthDays: z.number().int().min(7).max(60),
  translation: BSB,
  weeks: z.array(z.object({ week: z.number(), theme: z.string(), title: z.string(), bigIdea: z.string() })),
  days: z.array(Day)
}).superRefine((p, ctx) => {
  // exactly one entry per day 1..lengthDays; odd = inspiration, even = scripture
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
// Moments: write schemas for chosenLines, controllables, lockIn, reflect, sos, roughDay (truthCards: VerseCard[]), carRide, welcomeBack
// to match content/moments.json exactly.
```

## 2. User data (Dexie, database `nextplay`, version 1)

```ts
db.version(1).stores({
  settings:   'key',                          // key-value
  totals:     'key',                          // 'giants' | 'goliath' | 'resets'  → { key, value }
  progress:   'dayKey, firstOpenedAt',        // one row per opened Phase 1 day (= Stones gathered)
  routines:   '++id, date, moment, kind',     // Lock in and Reflect records
  journal:    '++id, dayKey, date, createdAt, type, lionBear',
  keptCards:  '++id, sourceId, keptAt',
  plays:      '++id, createdAt',              // his own play cards
  rotation:   'key'                           // rest-day / game-card / huddle indexes, "We talked" weeks
});
```

### `settings` (key → value)

| key | type | example |
| --- | --- | --- |
| `phase1Start` | ISO date | `"2027-01-31"` |
| `preseasonStart` | ISO date | `"2027-02-01"` |
| `gradingStart` | ISO date | `"2027-02-28"` |
| `trainingDays` | weekday[] | `["tue","thu","sat"]` |
| `gameDay` | weekday | `"sun"` |
| `defaultTipoff` | HH:MM | `"18:00"` |
| `huddleFrom` | HH:MM | `"17:00"` |
| `athleteName` | string | chosen by the athlete; stays on device |
| `inspireTime` | string | `"6:45 am"`, only shown in the Shortcuts guide |
| `parentPinHash` | string | `sha256(salt + pin)` |
| `onboarded` | boolean | `true` |
| `lastOpenedDate` | ISO date | used for "Welcome back" |
| `welcomeBackShownFor` | ISO date | so it shows once per return |
| `previewAll` | boolean | parent Preview: every Phase 1 day can be opened |

### `totals`

| key | Meaning | Written by |
| --- | --- | --- |
| `giants` | Giants faced: reps logged in Reflect + "+1" on any play card | `totals.addGiants()` |
| `goliath` | Goliath reps (subset of giants) | `totals.addGiants(n, { goliath: true })` |
| `resets` | Reset reps finished in sessions, Lock in and the drill | `totals.addReset()` |

Stones gathered is the row count of `progress`. Totals only go up; there is no subtract, and SOS never writes.

### `progress`

```ts
{ dayKey: 'p1-05', firstOpenedAt: '2027-02-04T07:12:00+08:00', completedResetAt?: string }
```

### `routines`

```ts
{
  id?: number,
  date: '2027-02-02',                    // local calendar date
  moment: 'lockIn' | 'reflect',
  kind: 'practice' | 'game' | 'test',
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
  type: 'scripture' | 'inspiration' | 'reflect' | 'rest' | 'free',
  prompt: string,
  choice?: string,
  text?: string,              // max 2,000 chars
  lionBear: boolean,          // Reflect best reps are tagged true; he can tag any entry
  createdAt: string, updatedAt: string
}
```
The rough day "Name it" choice is saved only if he taps Save, as a `free` entry.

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
{ "app": "nextplay", "schema": 1, "exportedAt": "...", "settings": {}, "totals": [], "progress": [], "routines": [], "journal": [], "keptCards": [], "plays": [], "rotation": [] }
```
Exclude `parentPinHash` from exports. Import replaces everything after a confirm step.
