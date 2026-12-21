# Data schema

Two kinds of data:
1. **Content** (in the repo, `content/*.json`): public, reviewed by the parents, bundled at build time.
2. **User data** (IndexedDB on the device only): settings, progress and journal. Never committed, never sent anywhere.

## 1. Content

### `content/config.json`

```json
{
  "appName": "NEXT PLAY",
  "anchors": {
    "preseasonStart": "2027-02-01",
    "gradingStart": "2027-02-28"
  },
  "defaults": {
    "phase1StartStrategy": "gradingStartMinusLength",
    "phase1Start": null,
    "trainingDays": ["tue", "thu", "sat"],
    "gameDay": "sun",
    "huddleDay": "sun",
    "postGameUnlockHours": 2
  },
  "resetCue": { "name": "Ball it up · Blow it out · Next", "short": "Ball · Blow · Next", "steps": ["(see file)"], "fistsCue": "Fists? Ball it up." },
  "playCards": ["(Goliath and Next shot; see file)"],
  "copy": { "welcomeBack": "Welcome back. Next play.", "...": "..." }
}
```

`phase1Start: null` with strategy `gradingStartMinusLength` means default start = `gradingStart − phase1.lengthDays` (2027-01-31 for 28 days).

Add Zod schemas for `resetCue`, `playCards` and `copy` in the same file.

### Zod schema (`src/content/schema.ts`)

```ts
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const weekday = z.enum(['mon','tue','wed','thu','fri','sat','sun']);

export const Clip = z.object({
  youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  sourceTitle: z.string(),          // the video's title on YouTube, for parent review
  speaker: z.string(),              // e.g. "Jeremy Lin"
  startSeconds: z.number().int().min(0).default(0),
  endSeconds: z.number().int().positive().nullable().default(null),
  reviewed: z.boolean(),            // only true clips are embedded
  reviewNote: z.string().optional() // parents' note, e.g. "watch 0:45–2:30"
});

export const Verse = z.object({
  ref: z.string(),                  // "1 Samuel 16:7"
  translation: z.string(),          // "WEB" or the family's choice
  text: z.string()                  // may be "" until filled; UI falls back to "Open your Bible to <ref>"
});

export const Option = z.object({ id: z.string(), text: z.string() });

const DayBase = z.object({
  day: z.number().int().min(1),
  week: z.number().int().min(1),
  theme: z.enum(['chosen','giants','stones','battle']),
  kicker: z.string(),               // "Inspired by Others" | "Let God Speak"
  title: z.string().max(28),        // condensed caps title, e.g. "SMILE AT THE GIANT"
  minutes: z.number().int().min(1).max(10),
  reset: z.literal('ball-blow-next')
});

export const InspirationDay = DayBase.extend({
  type: z.literal('inspiration'),
  clip: Clip,
  clipTitle: z.string(),            // shown under the tile, e.g. "Why Curry smiled after missing two free throws"
  story: z.string().max(220),       // 1–2 sentences
  question: z.object({ prompt: z.string(), options: z.array(Option).length(2) }),
  truth: z.object({ text: z.string(), verseRef: z.string(), verseText: z.string() }),
  journalPrompt: z.string()         // used by "Write a line"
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
  name: z.string(),                 // "BUILDING YOUR SLINGSHOT"
  lengthDays: z.number().int().min(7).max(60),
  weeks: z.array(z.object({ week: z.number(), theme: z.string(), title: z.string(), bigIdea: z.string() })),
  days: z.array(Day)
}).superRefine((p, ctx) => {
  // exactly one entry per day 1..lengthDays; odd = inspiration, even = scripture
});

export const Phase2 = z.object({
  id: z.literal('phase2'),
  name: z.string(),
  status: z.literal('roadmap'),
  dayTypes: z.record(z.object({ title: z.string(), minutes: z.number(), steps: z.array(z.string()) }))
});
```

## 2. User data (Dexie, database `nextplay`, version 1)

```ts
db.version(1).stores({
  settings: 'key',                       // key-value
  progress: 'dayKey, firstOpenedAt',     // one row per opened day
  journal:  '++id, dayKey, createdAt, type'
});
```

### `settings` (key → value)

| key | type | example |
| --- | --- | --- |
| `phase1Start` | ISO date | `"2027-01-31"` |
| `gradingStart` | ISO date | `"2027-02-28"` |
| `trainingDays` | weekday[] | `["tue","thu","sat"]` |
| `gameDay` | weekday | `"sun"` |
| `athleteName` | string | chosen by the athlete; stays on device |
| `parentPinHash` | string | `sha256(salt + pin)` |
| `onboarded` | boolean | `true` |
| `lastOpenedDate` | ISO date | used for "Welcome back" |

### `progress`

```ts
{ dayKey: 'p1-05', firstOpenedAt: '2027-02-04T07:12:00+08:00', completedResetAt?: string }
```
"Stones gathered" = count of rows. Never decreases.

### `journal`

```ts
{
  id?: number,
  dayKey: 'p1-06',                // phase + day, or 'free' for entries outside a session
  date: '2027-02-05',             // local calendar date
  type: 'scripture' | 'inspiration' | 'free',
  prompt: string,                 // the question shown
  choice?: string,                // quick-tap or question option text
  text?: string,                  // free text (max 2,000 chars)
  createdAt: string, updatedAt: string
}
```

### Backup file

```json
{ "app": "nextplay", "schema": 1, "exportedAt": "...", "settings": {...}, "progress": [...], "journal": [...] }
```
Exclude `parentPinHash` from exports.
