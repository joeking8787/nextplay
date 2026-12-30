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
  startSeconds: z.number().int().min(0).default(0),
  endSeconds: z.number().int().positive().nullable().default(null),
  /** Shown as the length badge. Leave out when it hasn't been checked: the badge hides. */
  durationSeconds: z.number().int().positive().optional(),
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

export const StoneId = z.enum([
  'brave',
  'thankful',
  'joyful',
  'neverQuit',
  'humble',
  'teamFirst',
  'selfControl',
  'honest',
  'forgiving',
  'workForGod',
  'trustGod',
  'respect',
]);

/** With `verseRef` the text is Scripture: content:check requires an exact substring. */
export const SayIt = z.strictObject({ text: text.max(100), verseRef: text.optional() });

export const StoneMoment = z.enum(['intro', 'pick', 'check', 'season', 'carry']);
const STONE_MOMENT_DAYS: Record<number, z.infer<typeof StoneMoment>> = {
  1: 'intro',
  7: 'pick',
  14: 'check',
  21: 'check',
  24: 'season',
  28: 'carry',
};

const dayBase = {
  day: z.number().int().min(1),
  week: z.number().int().min(1),
  theme: z.enum(['chosen', 'giants', 'getup', 'battle']),
  kicker: text,
  title: text.max(28),
  minutes: z.number().int().min(1).max(10),
  reset: z.literal('ball-blow-next'),
  stoneId: StoneId.nullable(),
  stoneMoment: StoneMoment.nullable(),
  sayIt: SayIt,
  doIt: text.max(140),
};

export const InspirationDay = z.strictObject({
  ...dayBase,
  type: z.literal('inspiration'),
  clip: Clip.nullable(), // null or reviewed: false → "Clip coming soon"
  clipTitle: text,
  story: text.max(220),
  /** Shown in Videos when the day has no stone. */
  virtue: z.strictObject({ name: text.max(20), line: text.max(100) }).optional(),
  question: z
    .strictObject({
      prompt: text,
      options: z.array(Option).length(2),
      /** The option the one line of feedback points to. No score, nothing saved. */
      answer: text,
    })
    .refine((q) => q.options.some((o) => o.id === q.answer), {
      message: 'answer must be the id of one of the options',
      path: ['answer'],
    }),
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
  truth: VerseCard.optional(),
  devotion: z.boolean().optional(),
  reading: z.array(text.max(320)).min(2).max(4).optional(),
  prayer: text.max(220).optional(),
});

export const Day = z.discriminatedUnion('type', [InspirationDay, ScriptureDay]);

export const Phase1 = z
  .strictObject({
    id: z.literal('phase1'),
    name: text,
    lengthDays: z.number().int().min(7).max(60),
    translation: BSB,
    about: z.string().optional(),
    habit: z.strictObject({
      name: text,
      steps: z
        .array(
          z.strictObject({
            id: z.enum(['catch', 'swap', 'thank', 'next']),
            label: text,
            line: text,
          }),
        )
        .length(4),
    }),
    weeks: z
      .array(
        z.strictObject({
          week: z.number().int(),
          theme: text,
          title: text,
          david: text,
          bigIdea: text,
          stonesGoal: text,
        }),
      )
      .length(4),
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
      const moment = STONE_MOMENT_DAYS[d.day] ?? null;
      if (d.stoneMoment !== moment) {
        ctx.addIssue({
          code: 'custom',
          path: ['days', i, 'stoneMoment'],
          message: `day ${d.day} stoneMoment must be ${moment}`,
        });
      }
      if (d.type === 'inspiration' && !d.stoneId === !d.virtue) {
        ctx.addIssue({
          code: 'custom',
          path: ['days', i, 'virtue'],
          message: `day ${d.day}: a clip day needs a stoneId or a virtue, not both`,
        });
      }
      if (d.type === 'scripture' && d.devotion && !(d.reading && d.prayer)) {
        ctx.addIssue({
          code: 'custom',
          path: ['days', i, 'devotion'],
          message: `day ${d.day}: a devotion day needs reading and prayer`,
        });
      }
    });
    for (let n = 1; n <= p.lengthDays; n++) {
      if (!seen.has(n)) ctx.addIssue({ code: 'custom', path: ['days'], message: `missing day ${n}` });
    }
  });

const ANCHOR_KINDS = ['feelings', 'circumstances', 'failing', 'others'] as const;

export const Anchor = z.strictObject({
  kind: z.enum(ANCHOR_KINDS),
  when: text,
  insteadOf: text,
  godsWay: text,
});

export const Stone = z.strictObject({
  id: StoneId,
  name: text.max(16),
  line: text.max(90),
  truth: VerseCard,
  david: z.strictObject({ text: text, ref: text /* pointer only */ }),
  anchors: z
    .array(Anchor)
    .refine((a) => a.map((x) => x.kind).join() === ANCHOR_KINDS.join(), {
      message: `needs exactly one anchor of each kind, in the order ${ANCHOR_KINDS.join(', ')}`,
    }),
});

const stoneCheckCopy = { title: text, prompt: text, keep: text, change: text };

export const Stones = z.strictObject({
  id: z.literal('stones'),
  translation: BSB,
  about: z.string().optional(),
  maxStones: z.literal(5),
  minStones: z.literal(1),
  anchorKinds: z.record(z.enum(ANCHOR_KINDS), text),
  intro: z.strictObject({
    title: text,
    lines: z.array(text).min(1),
    pointer: text,
    anchorCard: VerseCard,
    rockCard: VerseCard,
    button: text,
  }),
  moments: z.strictObject({
    pick: z.strictObject({
      day: z.literal(7),
      title: text,
      lines: z.array(text).min(1),
      saved: text,
      button: text,
    }),
    check14: z.strictObject({ day: z.literal(14), ...stoneCheckCopy }),
    check21: z.strictObject({ day: z.literal(21), ...stoneCheckCopy }),
    season: z.strictObject({
      day: z.literal(24),
      title: text,
      lines: z.array(text).min(1),
      button: text,
    }),
    carry: z.strictObject({
      day: z.literal(28),
      title: text,
      lines: z.array(text).min(1),
      button: text,
    }),
    seasonCheck: z.strictObject({ when: z.literal('firstRestDayOfMonth'), ...stoneCheckCopy }),
    lockIn: z.strictObject({ title: text, prompt: text, optional: z.literal(true) }),
  }),
  custom: z.strictObject({
    nameMax: z.number().int().positive(),
    godsWayMax: z.number().int().positive(),
    nameHint: text,
    godsWayHint: text,
    label: text,
  }),
  stones: z
    .array(Stone)
    .length(12)
    .refine((s) => new Set(s.map((x) => x.id)).size === s.length, 'duplicate stone id'),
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

export const SceneKey = z.enum([
  'chosen',
  'giants',
  'getup',
  'stones',
  'court',
  'lake',
  'home',
  'sea',
  'road',
  'forest',
  'leap',
  'summit',
]);
const SceneScreen = z.enum([
  'today',
  'truth',
  'inspire',
  'days',
  'stones',
  'drill',
  'lockIn',
  'battle',
  'test',
  'reflect',
  'sos',
  'huddle',
  'rough',
  'carRide',
  'journal',
  'install',
  'welcome',
  'parentSetup',
  'athleteSetup',
  'welcomeBack',
  'settings',
  'play',
  'playCard',
  'resetRep',
  'dayDone',
  'rest',
]);
const objectPosition = z.string().regex(/^\d{1,3}% \d{1,3}%$/);

/** Local scene images (public/scenes) and where each is used. */
export const Scenes = z.strictObject({
  images: z.record(
    SceneKey,
    z.strictObject({
      file: z.string().regex(/^[a-z]+\.webp$/),
      alt: text,
      position: objectPosition,
    }),
  ),
  screens: z.record(SceneScreen, SceneKey),
  weeks: z.record(
    z.enum(['chosen', 'giants', 'getup', 'battle']),
    z.strictObject({ banner: SceneKey, videos: z.array(SceneKey).min(1) }),
  ),
  /** Rotated through, so neighbouring video cards don't look the same. */
  videoPositions: z.array(objectPosition).min(1),
});

/** What a notification says. Short, so a phone shows it whole. */
const ReminderMessage = z.strictObject({ title: text.max(40), body: text.max(110) });

/** How the reset looks on court or, silently, at a desk: what to do at ball, blow and next. */
const ResetContext = z.strictObject({
  label: text,
  scenario: text,
  steps: z.tuple([text, text, text]),
});

export const Config = z.strictObject({
  appName: text,
  contentVersion: isoDate,
  anchors: z.strictObject({ preseasonStart: isoDate, gradingStart: isoDate }),
  defaults: z.strictObject({
    trainingDays: z.array(weekday),
    trainingDaysNote: z.string().optional(),
    gameDay: weekday,
    defaultTipoff: hhmm,
    postGameUnlockHours: z.number().min(0),
    huddleDay: weekday,
    huddleFrom: hhmm,
    welcomeBackAfterDays: z.number().int().min(1),
  }),
  /** Push reminders. `senderUrl` is the sender's address (docs/REMINDERS.md); null = not set up. */
  reminders: z.strictObject({
    senderUrl: z
      .string()
      .regex(/^https:\/\/[a-z0-9.-]+$/)
      .nullable(),
    beforeMinutes: z.number().int().min(0),
    practiceMinutes: z.number().int().min(0),
    untimedAt: hhmm,
    quietFrom: hhmm,
    quietUntil: hhmm,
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
    contexts: z.strictObject({ court: ResetContext, desk: ResetContext }).optional(),
  }),
  /** "Why this works": two or three plain sentences each, no links. */
  scienceNotes: z
    .array(z.strictObject({ id: text, title: text, body: text.max(300) }))
    .refine((s) => new Set(s.map((x) => x.id)).size === s.length, 'duplicate science note id')
    .optional(),
  copy: z.record(z.string(), z.string()),
  playCards: z.array(PlayCard).min(1),
  playCardNote: z.string().optional(),
  scenes: Scenes,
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
  steps: z.array(
    z.enum([
      'controllable',
      'takeStone',
      'target',
      'playCard',
      'imagery',
      'battleCard',
      'reset',
    ]),
  ),
  controllables: z.array(text).optional(),
});

const InstallSteps = z
  .array(
    z.strictObject({
      title: text,
      line: text,
      /** The button to look for in the browser. */
      icon: z.enum(['share', 'addToHome', 'more']).optional(),
    }),
  )
  .min(1);

export const Moments = z.strictObject({
  translation: BSB,
  chosenLines: z
    .array(z.strictObject({ id: text, text: text, refs: text /* pointer only */ }))
    .min(1),
  controllables: z.array(text).min(1),
  /** Lock in shows an anchor; the reset rep and drill rotate the rest. */
  processCues: z
    .strictObject({ courtAnchor: text, schoolAnchor: text, rotating: z.array(text).min(1) })
    .optional(),
  lockIn: z.strictObject({
    practice: LockInKind,
    game: LockInKind,
    test: LockInKind,
    target: z.strictObject({
      min: z.number().int().min(0),
      max: z.number().int().min(1),
      default: z.number().int().min(0),
    }),
    notMyJob: z
      .strictObject({ court: z.array(text).min(1), test: z.array(text).min(1) })
      .optional(),
    bodyLine: text,
    imagery: z.strictObject({
      minutes: z.number(),
      scenes: z.array(z.strictObject({ id: text, title: text, script: text })).min(1),
    }),
    battleCard: VerseCard,
    stepNotes: z.record(z.string(), z.string()).optional(),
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
    lockedNote: z.string().includes('{time}'),
    stoppingPoint: z
      .strictObject({
        title: text,
        note: text,
        controlledLabel: text,
        dataLabel: text,
        dataPlaceholder: text,
        truthLabel: text,
        truthChips: z.array(text).min(1),
      })
      .optional(),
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
    helpline: z.strictObject({
      before: text,
      label: text,
      tel: z.string().regex(/^\d+$/),
      after: text,
    }),
  }),
  carRide: z.strictObject({
    firstWords: text,
    steps: z.array(text).min(1),
    questions: z.array(text).min(1),
    privacyFooter: text,
  }),
  welcomeBack: z.strictObject({ title: text, body: text, footer: text }),
  reminders: z.strictObject({
    messages: z.strictObject({
      morning: z.array(ReminderMessage).min(1),
      practice: ReminderMessage,
      practiceUntimed: ReminderMessage,
      game: ReminderMessage,
      reflect: ReminderMessage,
      huddle: ReminderMessage,
    }),
    welcome: ReminderMessage,
    page: z.strictObject({
      title: text,
      line: text,
      morningLabel: text,
      morningNote: text,
      privacy: text,
      turnOn: text,
      turnOff: text,
      notNow: text,
      turnedOn: text,
      turnedOff: text,
      blocked: text,
      failed: text,
      unavailable: text,
    }),
    rowTitle: text,
    rowSub: text,
    settingsSub: text,
    setupNote: text,
  }),
  install: z.strictObject({
    title: text,
    line: text,
    steps: z.strictObject({
      ios: InstallSteps,
      android: InstallSteps,
      inApp: InstallSteps,
      desktop: InstallSteps,
    }),
    backupTitle: text,
    backupLine: text,
    add: text,
    notNow: text,
    addedTitle: text,
    addedLine: text,
    stay: text,
    copyLink: text,
    copied: text,
    rowTitle: text,
    rowSub: text,
  }),
  welcome: z.strictObject({
    title: text,
    purpose: text,
    chosen: text,
    routineTitle: text,
    /** The step without `when` is the playing itself: nothing in the app is used then. */
    routine: z.array(z.strictObject({ name: text, when: text.optional(), line: text })).length(4),
    resetTitle: text,
    resetLine: text,
    privacy: text,
    button: text,
  }),
});

export type SceneKey = z.infer<typeof SceneKey>;
export type SceneScreen = z.infer<typeof SceneScreen>;
export type Clip = z.infer<typeof Clip>;
export type Verse = z.infer<typeof Verse>;
export type VerseCard = z.infer<typeof VerseCard>;
export type InspirationDay = z.infer<typeof InspirationDay>;
export type ScriptureDay = z.infer<typeof ScriptureDay>;
export type Day = z.infer<typeof Day>;
export type Phase1 = z.infer<typeof Phase1>;
export type StoneId = z.infer<typeof StoneId>;
export type Stone = z.infer<typeof Stone>;
export type Stones = z.infer<typeof Stones>;
export type RestDay = z.infer<typeof RestDay>;
export type Phase2 = z.infer<typeof Phase2>;
export type PlayCard = z.infer<typeof PlayCard>;
export type Config = z.infer<typeof Config>;
export type Moments = z.infer<typeof Moments>;
