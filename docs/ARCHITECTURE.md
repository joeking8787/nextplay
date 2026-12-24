# Architecture

## Recommended stack

| Concern | Choice | Why |
| --- | --- | --- |
| Build | **Vite 6** + **React 18** + **TypeScript** (strict) | Fast static output; the owner already works in TS/React |
| Routing | **React Router `HashRouter`** | GitHub Pages has no server rewrites; hash routes never 404 on refresh |
| Storage | **Dexie** (IndexedDB) | Durable, larger than localStorage, works offline; handles future voice notes (blobs) |
| Validation | **Zod** | Validates content JSON at build and runtime; typed content |
| Offline / install | **vite-plugin-pwa** (Workbox, `generateSW`) | Precaches the app shell and content; "Add to Home Screen" on iPhone |
| Styling | Plain CSS with custom properties (tokens in `src/styles/tokens.css`) | No UI framework needed; matches the dark tokens |
| Fonts | Inter + Barlow Condensed, **self-hosted** (`@fontsource/inter`, `@fontsource/barlow-condensed`) | No Google Fonts request; works offline |
| Tests | **Vitest** (+ Testing Library) and **Playwright** (WebKit project for iPhone Safari) | Date logic and offline behaviour must be tested |
| Deploy | **GitHub Actions → GitHub Pages** | `.github/workflows/deploy.yml` is included |

Why not plain HTML/JS: the app has state (settings, totals, journal, kept cards, his own plays), content-driven templates and offline caching. React + Dexie keeps that simple and testable. Why not Next.js: it adds server concepts Pages can't run.

## GitHub Pages compatibility

- `vite.config.ts`: `base: './'` so assets load from `https://<user>.github.io/<repo>/`.
- `HashRouter`, so deep links look like `/<repo>/#/day/5`.
- PWA manifest: `start_url: "./"`, `scope: "./"`, `display: "standalone"`, `theme_color: "#0369A1"`, `background_color: "#F0F8FF"`. Include 192 and 512 px icons plus `apple-touch-icon` (180 px).
- Add `public/.nojekyll`.
- Repo setting: **Settings → Pages → Source: GitHub Actions**.

## The routine engine

The app has **one routine engine with three moments**: Inspire, Lock in and Reflect (SPEC §2). Build it once and reuse it in Phase 1 and Season mode.

- `src/lib/schedule.ts` decides the **state** (`preseason | season`) and the **day type** (`training | game | rest`, plus the `huddle` overlay) for a calendar date.
- `src/engine/today.ts` turns state + day type + settings + progress into the ordered list of **moment cards** for Today, for example `[chosen, lockIn(practice), reflect(practice), book(day 19)]`, or in Season mode `[chosen, shortInspire, lockIn(game), reflect(game, unlocksAt), huddle, book]`. It is a pure function and fully unit-tested.
- `src/engine/steps/` holds the building blocks: `ChosenStep`, `DayPageStep`, `PickControllableStep`, `TargetStep`, `PlayCardStep`, `ImageryStep`, `BattleCardStep`, `HowDidItGoStep`, `DidIDoItStep`, `LogRepsStep`, `OneLineStep`, `BreathPrayerStep`, `ResetRepStep`.
- `src/engine/routines.ts` lists which steps each moment uses for each kind, read from `content/moments.json` (`lockIn.practice.steps`, `lockIn.game.steps`, `lockIn.test.steps`). Season mode does not get its own engine.
- Every moment can be skipped. A moment not done by the end of the day disappears; nothing records it as missed.

## File tree

```
next-play/
├─ .github/workflows/deploy.yml
├─ CLAUDE.md
├─ SPEC.md
├─ README.md
├─ PROMPT_FOR_CLAUDE_CODE.md
├─ docs/  (ARCHITECTURE, DATA_SCHEMA, DESIGN, MILESTONES, STONES, CONTENT_REVIEW, VERSE_CHECK)
├─ design/                      # exports of the 21 mockup screens (reference only)
├─ content/
│  ├─ config.json               # dates, defaults, reset cue, play cards, copy, Bible attribution
│  ├─ phase1.json               # 28 Inspire days
│  ├─ phase2.json               # Season mode: rest days, game-day cards, Huddle questions
│  ├─ moments.json              # Chosen lines, Lock in, Reflect, SOS, rough day, car-ride card
│  └─ stones.json               # Five Stones: 12 stones, intro, stone moments, custom-stone limits
├─ public/
│  ├─ .nojekyll
│  └─ icons/ (icon-192.png, icon-512.png, apple-touch-icon.png, maskable-512.png)
├─ scripts/
│  └─ content-check.ts          # validates content with the Zod schemas
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx                   # HashRouter + routes
│  ├─ styles/ (tokens.css, base.css)
│  ├─ content/
│  │  ├─ schema.ts              # Zod schemas + inferred types
│  │  ├─ load.ts                # imports content/*.json, validates, exports typed content
│  │  └─ scripture.ts           # excerpt + ellipsis rules, "· BSB" label, missing-text fallback, sayIt rendering
│  ├─ lib/
│  │  ├─ dates.ts               # calendar-date helpers (todayKey, daysBetween, addDays, weekday)
│  │  ├─ schedule.ts            # getAppState, getDayType, huddle and Reflect unlock times
│  │  ├─ db.ts                  # Dexie database
│  │  ├─ totals.ts              # the four totals; the only code that writes them
│  │  ├─ stones.ts              # his Five Stones (myStones table); writes the stones journal entry; no scoring
│  │  ├─ settings.ts            # merge config defaults with saved settings
│  │  ├─ backup.ts              # export/import JSON
│  │  └─ pin.ts                 # parent PIN (SHA-256 + salt; a convenience lock, not security)
│  ├─ engine/
│  │  ├─ today.ts               # day → ordered moment cards
│  │  ├─ routines.ts            # moment → steps (from content/moments.json)
│  │  └─ steps/                 # one component per building block
│  ├─ components/
│  │  ├─ TopBar, TabBar, Button, Card, Pill, Chip, Stepper (− n +)
│  │  ├─ ChosenCard, MomentCard, TruthCard, VerseCard, QuestionCard, QuickTaps, KeepCardButton
│  │  ├─ VideoTile.tsx          # click-to-load YouTube facade
│  │  ├─ JournalSheet.tsx       # one-line journal bottom sheet
│  │  ├─ DayProgress.tsx        # 28 small tiles, filled when opened (Days done)
│  │  ├─ StoneTile, StoneSpotlight, AnchorRow   # Five Stones building blocks
│  │  ├─ TodaysPlayCard.tsx     # Say it · Thank · Do it at the end of every day page
│  │  ├─ YesterdayPlayCard.tsx  # once-a-day check-in on Today (Did it · Not yet)
│  │  ├─ ResetNowButton.tsx     # bottom of Today and in Stones; navigates to #/sos with no await
│  │  └─ BreathRing.tsx         # Ball · Blow · Next animation (reduced-motion aware)
│  └─ pages/
│     ├─ Welcome, SetupParent, SetupAthlete
│     ├─ Today (Phase 1 and Season mode; Welcome back shows once)
│     ├─ DayPage (→ InspirationDay | ScriptureDay), ResetRep, Done, RestDay
│     ├─ LockIn, Reflect, Sos, RoughDay, Huddle
│     ├─ Days, Stones, PlayCard, ResetDrill, Journal
│     ├─ StonesIntro, StoneDetail, MyStones (editor), StoneCheck   # screens 22-25; StoneMoment picks one by day.stoneMoment
│     └─ Settings, CarRide, About
├─ tests/ (unit: dates, schedule, today engine, totals, scripture, schema, stones; e2e: flow, stones, lockin-reflect, sos, offline)
├─ index.html                    # includes the Content-Security-Policy meta tag
├─ vite.config.ts, tsconfig.json, package.json, eslint.config.js
```

## Routes

Exactly as in SPEC §6, Routes. `#/reset` redirects to `#/sos`. Unknown routes go to `#/`.

## Content loading

`src/content/load.ts` imports the JSON files at build time (`import phase1 from '../../content/phase1.json'`), validates them with Zod, and exports typed objects. Content is bundled and precached; there is no runtime fetch. `scripts/content-check.ts` runs the same schemas in CI.

It **fails** on:
- a schema error, or a missing or duplicate day number (day types come from the file; there is no odd/even rule);
- a day with `devotion: true` but no `reading` or `prayer`;
- a `sayIt.verseRef` whose `text` is not an exact substring of that reference's BSB text;
- a `stoneId` that isn't in `content/stones.json`, a `stoneMoment` on the wrong day (intro 1, pick 7, check 14 and 21, season 24, carry 28), or a stone without exactly one anchor of each kind;
- empty verse text, or a `translation` other than `BSB`;
- an `excerpt` / `verseExcerpt` that is not an exact substring of its passage's text;
- the same reference with different text in two places.

It **warns** on:
- clips with `"reviewed": false` (they render as "Clip coming soon").

## Schedule logic

Implement exactly as in SPEC §4. `getAppState(settings, todayKey)` returns `preseason | season` and `getDayType(settings, todayKey)` returns `training | game | rest`. `isHuddleTime(settings, now)` and `reflectUnlocksAt(settings, tipoff, todayKey)` handle the time-of-day rules. Unit tests must cover: the day before and on grading day, a training day before and after `preseasonStart`, Sunday before and after `huddleFrom` (Huddle), game Reflect locked and unlocked around tip-off + 2 h, the book's place never changing a habit card, month boundaries and DST.

## Totals

All four totals (SPEC §1, Totals) are written only through `src/lib/totals.ts`, which exposes `addGiants(n, {goliath})`, `addReset()` and `markDayDone(dayKey)` (Days done; formerly `gatherStone`). There is no function to subtract or reset a total. The SOS screen does not import `totals.ts` (enforce with an ESLint `no-restricted-imports` rule on `src/pages/Sos.tsx`).

## SOS performance

`ResetNowButton` navigates synchronously to `#/sos`. The SOS page is in the main bundle (not lazy-loaded), reads nothing from IndexedDB before first paint, and starts the ring on mount. A Playwright test asserts that SOS is visible less than 2 seconds after the tap on a throttled WebKit profile.

## YouTube: privacy-enhanced, click-to-load

`VideoTile` renders the designed tile with no network request. On tap:
1. If `!navigator.onLine` → show "You're offline. The story still counts; watch it later."
2. Else replace the tile with an `<iframe>`:
   `https://www.youtube-nocookie.com/embed/{youtubeId}?start={startSeconds}&end={endSeconds}&rel=0&modestbranding=1&playsinline=1&autoplay=1`
   with `title`, `allow="autoplay; encrypted-media; picture-in-picture"`, `referrerpolicy="strict-origin-when-cross-origin"`, `loading="lazy"`.
3. Clips with `reviewed: false` never load; show the story text and "Clip coming soon".

Do not fetch YouTube thumbnails (keeps the "no request before tap" rule).

## Content Security Policy (meta tag in `index.html`)

```
default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline';
font-src 'self'; script-src 'self'; connect-src 'self';
frame-src https://www.youtube-nocookie.com; media-src 'self' blob:;
```

## Storage (Dexie)

Database name `nextplay`, version 2 (version 2 adds `myStones`; see `docs/DATA_SCHEMA.md`). Stones are read and written only through `src/lib/stones.ts` (`getMyStones`, `saveMyStones`, `setFocus`, `starStone`), which also writes the `stones` journal entry on every change and never computes any score. Tables and fields are in `docs/DATA_SCHEMA.md`. Request persistent storage on first launch (`navigator.storage.persist()`). Backups: Settings → "Export" downloads `nextplay-backup-YYYY-MM-DD.json`; "Import" restores it after a confirm step.

## Reminders

Opt-in web push, sent by a small Cloudflare Worker (`sender/`, `wrangler.jsonc`). `src/lib/reminders.ts` decides what is due and is shared by the app's tests and the sender; `src/lib/push.ts` handles permission and keeps the sender's copy of the week up to date; `public/push.js` shows the notification from the service worker. See `docs/REMINDERS.md`. No notification ever goes to parents.
