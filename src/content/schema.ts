// Zod schemas for content/*.json. Follows docs/DATA_SCHEMA.md §1, written for Zod 4.
// Objects are strict so a typo in a content key fails content:check.
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const hhmm = z.string().regex(/^\d{2}:\d{2}$/);
const weekday = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
const BSB = z.literal('BSB');
const text = z.string().min(1);
const routineKind = z.enum(['practice', 'game', 'test']);

const excerptOk = (whole: string, part: string | undefined) => !part || whole.includes(part);

export const Clip = z.strictObject({
  youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  sourceTitle: z.string(),
  speaker: z.string(),
  format: z.enum(['wide', 'short']).default('wide'),
  startSeconds: z.number().int().min(0).default(0),
  endSeconds: z.number().int().positive().nullable().default(null),
  reviewed: z.boolean(),
  reviewNote: z.string().optional(),
});

export const Verse = z
  .strictObject({
    ref: text,
    translation: BSB,
    text: z.string().trim().min(1, 'verse text is empty'),
    excerpt: z.string().min(1).optional(),
  })
  .refine((v) => excerptOk(v.text, v.excerpt), {
    message: 'excerpt must be an exact substring of text',
    path: ['excerpt'],
  });

const verseCardShape = {
  text: text,
  verseRef: text,
  translation: BSB,
  verseText: z.string().trim().min(1, 'verse text is empty'),
  verseExcerpt: z.string().min(1).optional(),
};
const verseCardRefine = <T extends { verseText: string; verseExcerpt?: string }>(c: T) =>
  excerptOk(c.verseText, c.verseExcerpt);
const verseCardMsg = {
  message: 'verseExcerpt must be an exact substring of verseText',
  path: ['verseExcerpt'],
};

export const VerseCard = z.strictObject(verseCardShape).refine(verseCardRefine, verseCardMsg);
export const IdVerseCard = z
  .strictObject({ id: text, ...verseCardShape })
  .refine(verseCardRefine, verseCardMsg);

export const Option = z.strictObject({ id: text, text: text });

const dayBase = {
  day: z.number().int().min(1),
  week: z.number().int().min(1),
  theme: z.enum(['chosen', 'giants', 'stones', 'battle']),
  kicker: text,
  title: text.max(28),
  minutes: z.number().int().min(1).max(10),
  reset: z.literal('ball-blow-next'),
};

export const InspirationDay = z.strictObject({
  ...dayBase,
  type: z.literal('inspiration'),
  clip: Clip,
  clipTitle: text,
  story: text.max(220),
  question: z.strictObject({ prompt: text, options: z.array(Option).length(2) }),
  // Optional recall card: key words from earlier days.
  remember: z.strictObject({ prompt: text, words: z.array(text).min(2).max(6) }).optional(),
  truth: VerseCard,
  journalPrompt: text,
});

export const ScriptureDay = z.strictObject({
  ...dayBase,
  type: z.literal('scripture'),
  verse: Verse,
  plainWords: text.max(160),
  prompt: text,
  quickTaps: z.array(text).length(3),
});

export const Day = z.discriminatedUnion('type', [InspirationDay, ScriptureDay]);

export const Phase1 = z
  .strictObject({
    id: z.literal('phase1'),
    name: text,
    lengthDays: z.number().int().min(7).max(60),
    translation: BSB,
    about: z.string().optional(),
    weeks: z.array(
      z.strictObject({ week: z.number().int(), theme: text, title: text, bigIdea: text }),
    ),
    days: z.array(Day),
  })
  .superRefine((p, ctx) => {
    const seen = new Set<number>();
    p.days.forEach((d, i) => {
      if (seen.has(d.day)) {
        ctx.addIssue({ code: 'custom', path: ['days', i, 'day'], message: `duplicate day ${d.day}` });
      }
      seen.add(d.day);
      if (d.day > p.lengthDays) {
        ctx.addIssue({ code: 'custom', path: ['days', i, 'day'], message: `day ${d.day} > lengthDays` });
      }
      const expected = d.day % 2 === 1 ? 'inspiration' : 'scripture';
      if (d.type !== expected) {
        ctx.addIssue({
          code: 'custom',
          path: ['days', i, 'type'],
          message: `day ${d.day} must be ${expected} (odd = inspiration, even = scripture)`,
        });
      }
    });
    for (let n = 1; n <= p.lengthDays; n++) {
      if (!seen.has(n)) ctx.addIssue({ code: 'custom', path: ['days'], message: `missing day ${n}` });
    }
  });

export const RestDay = z.strictObject({
  id: text,
  title: text.max(28),
  verse: Verse,
  plainWords: text.max(160),
  prompt: text,
  quickTaps: z.array(text).length(3),
});

const DayTypeMoments = z.strictObject({
  title: text,
  moments: z.array(text),
  minutes: z.number(),
  steps: z.array(text),
});

export const Phase2 = z.strictObject({
  id: z.literal('phase2'),
  name: text,
  status: z.literal('active'),
  translation: BSB,
  about: z.string().optional(),
  dayTypes: z.strictObject({
    training: DayTypeMoments,
    game: DayTypeMoments,
    rest: DayTypeMoments,
    huddle: DayTypeMoments,
  }),
  shortInspire: z.strictObject({
    minutes: z.number(),
    source: z.literal('keptCardsFirst'),
    fallbackCards: z.literal('gameDayCards'),
    note: z.string(),
  }),
  restDays: z.array(RestDay).min(7),
  keptRestPage: z.strictObject({ title: text, prompt: text, quickTaps: z.array(text).min(2) }),
  gameDayCards: z.array(IdVerseCard).min(4),
  huddleQuestions: z.array(text).min(8),
  rotation: z.record(z.string(), z.string()),
});

export const PlayCard = z.strictObject({
  id: text,
  name: text,
  number: text,
  subtitle: text,
  if: text,
  say: text,
  do: z.array(text).min(1).max(4),
  truth: text,
  verseRef: text, // pointer only, never verse text
  countsAs: z.enum(['goliath', 'giant']),
  usedFor: z.array(routineKind),
});

export const Config = z.strictObject({
  appName: text,
  contentVersion: isoDate,
  anchors: z.strictObject({ preseasonStart: isoDate, gradingStart: isoDate }),
  defaults: z.strictObject({
    phase1StartStrategy: z.literal('gradingStartMinusLength'),
    phase1Start: isoDate.nullable(),
    trainingDays: z.array(weekday),
    trainingDaysNote: z.string().optional(),
    gameDay: weekday,
    defaultTipoff: hhmm,
    postGameUnlockHours: z.number().min(0),
    huddleDay: weekday,
    huddleFrom: hhmm,
    huddleFromPhase1Day: z.number().int().min(1),
    welcomeBackAfterDays: z.number().int().min(1),
  }),
  resetCue: z.strictObject({
    id: z.literal('ball-blow-next'),
    name: z.literal('Ball it up · Blow it out · Next'),
    short: z.literal('Ball · Blow · Next'),
    seconds: z.number().int().positive(),
    steps: z
      .array(
        z.strictObject({
          id: z.enum(['ball', 'blow', 'next']),
          label: text,
          seconds: z.number().positive(),
          instruction: text,
          chip: text,
        }),
      )
      .length(3),
    fistsCue: text,
    coachingPoints: z.array(text),
    practiceLine: text,
  }),
  copy: z.record(z.string(), z.string()),
  playCards: z.array(PlayCard).min(1),
  playCardNote: z.string().optional(),
  scripture: z.strictObject({
    translation: BSB,
    translationName: z.literal('Berean Standard Bible'),
    licence: text,
    attribution: text,
    fallbackWhenTextMissing: z.string().includes('{ref}'),
  }),
  video: z.strictObject({
    host: z.literal('https://www.youtube-nocookie.com/embed/'),
    onlyReviewed: z.literal(true),
    loadOnTap: z.literal(true),
  }),
});

const LockInKind = z.strictObject({
  kicker: text,
  minutes: z.number().int().min(1).max(10),
  playCard: text,
  steps: z.array(z.enum(['controllable', 'target', 'playCard', 'imagery', 'battleCard', 'reset'])),
  controllables: z.array(text).optional(),
});

export const Moments = z.strictObject({
  translation: BSB,
  chosenLines: z
    .array(z.strictObject({ id: text, text: text, refs: text /* pointer only */ }))
    .min(1),
  controllables: z.array(text).min(1),
  lockIn: z.strictObject({
    practice: LockInKind,
    game: LockInKind,
    test: LockInKind,
    target: z.strictObject({
      min: z.number().int().min(0),
      max: z.number().int().min(1),
      default: z.number().int().min(0),
    }),
    bodyLine: text,
    imagery: z.strictObject({
      minutes: z.number(),
      scenes: z.array(z.strictObject({ id: text, title: text, script: text })).min(1),
    }),
    battleCard: VerseCard,
  }),
  reflect: z.strictObject({
    practice: z.strictObject({ kicker: text, minutes: z.number().int().min(1).max(10) }),
    game: z.strictObject({
      kicker: text,
      minutes: z.number().int().min(1).max(10),
      unlockHoursAfterTipoff: z.number().min(0),
    }),
    howDidItGo: z.array(text).length(3),
    didIDoIt: z.array(text).length(3),
    targetLine: z.strictObject({ met: text, under: text, zero: text }),
    breathPrayer: z.strictObject({ in: text, out: text }),
  }),
  sos: z.strictObject({
    steps: z.array(text).length(3),
    ringWord: text,
    line: text,
    footer: text,
    exits: z.strictObject({ good: text, rough: text }),
  }),
  roughDay: z.strictObject({
    intro: text,
    feelings: z.array(text).min(1),
    truthCards: z.array(IdVerseCard).min(1),
    talkButton: text,
    talkNote: text,
    okButton: text,
  }),
  carRide: z.strictObject({
    firstWords: text,
    steps: z.array(text).min(1),
    questions: z.array(text).min(1),
    privacyFooter: text,
  }),
  welcomeBack: z.strictObject({ title: text, body: text, footer: text }),
});

export type Clip = z.infer<typeof Clip>;
export type Verse = z.infer<typeof Verse>;
export type VerseCard = z.infer<typeof VerseCard>;
export type InspirationDay = z.infer<typeof InspirationDay>;
export type ScriptureDay = z.infer<typeof ScriptureDay>;
export type Day = z.infer<typeof Day>;
export type Phase1 = z.infer<typeof Phase1>;
export type RestDay = z.infer<typeof RestDay>;
export type Phase2 = z.infer<typeof Phase2>;
export type PlayCard = z.infer<typeof PlayCard>;
export type Config = z.infer<typeof Config>;
export type Moments = z.infer<typeof Moments>;
