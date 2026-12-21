# Architecture

## Recommended stack

| Concern | Choice | Why |
| --- | --- | --- |
| Build | **Vite 6** + **React 18** + **TypeScript** (strict) | Fast static output; the owner already works in TS/React |
| Routing | **React Router `HashRouter`** | GitHub Pages has no server rewrites; hash routes never 404 on refresh |
| Storage | **Dexie** (IndexedDB) | Durable, larger than localStorage, works offline; handles future voice notes (blobs) |
| Validation | **Zod** | Validates content JSON at build and runtime; typed content |
| Offline / install | **vite-plugin-pwa** (Workbox, `generateSW`) | Precaches the app shell and content; "Add to Home Screen" on iPhone |
| Styling | Plain CSS with custom properties (tokens in `src/styles/tokens.css`) | No UI framework needed; matches the Sky Blue tokens |
| Fonts | Inter + Barlow Condensed, **self-hosted** (`@fontsource/inter`, `@fontsource/barlow-condensed`) | No Google Fonts request; works offline |
| Tests | **Vitest** (+ Testing Library) and **Playwright** (WebKit project for iPhone Safari) | Date logic and offline behaviour must be tested |
| Deploy | **GitHub Actions → GitHub Pages** | `.github/workflows/deploy.yml` is included |

Why not plain HTML/JS: the app has state (settings, journal, progress), content-driven templates and offline caching. React + Dexie keeps that simple and testable. Why not Next.js: it adds server concepts Pages can't run.

## GitHub Pages compatibility

- `vite.config.ts`: `base: './'` so assets load from `https://<user>.github.io/<repo>/`.
- `HashRouter`, so deep links look like `/<repo>/#/day/5`.
- PWA manifest: `start_url: "./"`, `scope: "./"`, `display: "standalone"`, `theme_color: "#0369A1"`, `background_color: "#F0F8FF"`. Include 192 and 512 px icons plus `apple-touch-icon` (180 px).
- Add `public/.nojekyll`.
- Repo setting: **Settings → Pages → Source: GitHub Actions**.

## File tree

```
next-play/
├─ .github/workflows/deploy.yml
├─ CLAUDE.md
├─ SPEC.md
├─ README.md
├─ docs/  (ARCHITECTURE, DATA_SCHEMA, DESIGN, MILESTONES, CONTENT_REVIEW)
├─ design/                      # PNG exports of the mockups (reference only)
├─ content/
│  ├─ config.json
│  ├─ phase1.json
│  └─ phase2.json
├─ public/
│  ├─ .nojekyll
│  ├─ icons/ (icon-192.png, icon-512.png, apple-touch-icon.png, maskable-512.png)
├─ scripts/
│  └─ content-check.ts          # validates content with the Zod schemas
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx                   # HashRouter + routes
│  ├─ styles/ (tokens.css, base.css)
│  ├─ content/
│  │  ├─ schema.ts              # Zod schemas + inferred types
│  │  └─ load.ts                # imports content/*.json, validates, exports typed content
│  ├─ lib/
│  │  ├─ dates.ts               # calendar-date helpers (todayKey, daysBetween, addDays, weekday)
│  │  ├─ schedule.ts            # getAppState(settings, today) → before | phase1 | gap | phase2
│  │  ├─ db.ts                  # Dexie database (settings, journal, progress)
│  │  ├─ settings.ts            # read/merge config defaults with saved settings
│  │  ├─ backup.ts              # export/import JSON
│  │  └─ pin.ts                 # parent PIN (hashed with SHA-256 + salt; a convenience lock, not security)
│  ├─ components/
│  │  ├─ TopBar.tsx, TabBar.tsx, Button.tsx, Card.tsx, Pill.tsx
│  │  ├─ ChosenCard.tsx, TruthCard.tsx, QuestionCard.tsx, QuickTaps.tsx
│  │  ├─ VideoTile.tsx          # click-to-load YouTube facade
│  │  ├─ JournalSheet.tsx       # one-line journal bottom sheet
│  │  ├─ StoneProgress.tsx      # 28 stones, filled when opened
│  │  └─ BreathRing.tsx         # Ball · Blow · Next animation (reduced-motion aware)
│  └─ pages/
│     ├─ Home.tsx, Days.tsx, DayPage.tsx (→ InspirationDay | ScriptureDay)
│     ├─ InspirationDay.tsx, ScriptureDay.tsx
│     ├─ Reset.tsx, Stones.tsx, Journal.tsx
│     ├─ Settings.tsx, Welcome.tsx, Season.tsx (Phase 2 placeholder)
├─ tests/ (unit: dates, schedule, schema; e2e: flow.spec.ts, offline.spec.ts)
├─ index.html                    # includes the Content-Security-Policy meta tag
├─ vite.config.ts, tsconfig.json, package.json, .eslintrc.cjs
```

## Content loading

`src/content/load.ts` imports the JSON files at build time (`import phase1 from '../../content/phase1.json'`), validates them with Zod, and exports typed objects. Content is therefore bundled and precached; no runtime fetch. `scripts/content-check.ts` runs the same schemas in CI and prints warnings for:
- clips with `"reviewed": false` (they render as "Clip coming soon"),
- scripture entries with empty `text` (they render as "Open your Bible to <ref>"),
- schedule gaps (missing day numbers, wrong day types).

## Schedule logic

Implement exactly as in `SPEC.md §3`. `getAppState(settings, todayKey)` returns `{ state, dayNumber, phase1Length, daysUntilStart, phase2DayType }`. Unit tests must cover: the day before start, Day 1, Day 28, the gap, grading day, a start date changed to the past/future, and DST boundaries.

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

Database name `nextplay`, version 1. Tables and fields are in `docs/DATA_SCHEMA.md`. Request persistent storage on first launch (`navigator.storage.persist()`). Backups: Settings → "Export backup" downloads `nextplay-backup-YYYY-MM-DD.json`; "Import" restores it after a confirm step.

## Reminders

No push in v1. The Welcome flow shows how to add an iPhone Shortcuts personal automation ("Time of day → Open URL" with the app URL). Do not implement Web Push.
