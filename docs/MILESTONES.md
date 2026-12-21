# Milestones

Each item is one pull request. Turn each into a GitHub issue with the ID as a prefix. Target: M1–M4 shipped before the Phase 1 start date (default Sunday 31 January 2027). For an earlier pilot, ship M1–M3 and set an earlier start date.

## M1: Scaffold and deploy

- **M1-1 Project scaffold.** Vite + React + TS (strict), ESLint, Prettier, Vitest, Playwright (Chromium + WebKit), `HashRouter`, self-hosted fonts, tokens.css, CSP meta, `.nojekyll`.
- **M1-2 GitHub Pages deploy.** `.github/workflows/deploy.yml` (provided). `base: './'`.
- **M1-3 PWA.** vite-plugin-pwa, manifest, icons (simple placeholder: a sky-blue rounded square with "NP" in Barlow Condensed), precache all content.

Done when: the site loads at `https://<user>.github.io/<repo>/`, installs via Safari "Add to Home Screen", and loads in Airplane mode after one visit.

## M2: Content and schedule engine

- **M2-1 Content schemas.** `src/content/schema.ts` (Zod, per `docs/DATA_SCHEMA.md`), `load.ts`, and `npm run content:check` (fails on schema errors; warns on unreviewed clips and empty verse text).
- **M2-2 Date and schedule logic.** `src/lib/dates.ts`, `src/lib/schedule.ts` per `SPEC.md §3`.
- **M2-3 Storage.** Dexie DB (`settings`, `progress`, `journal`), settings merge with `content/config.json`, `navigator.storage.persist()`.

Done when: unit tests pass for the day before start, Day 1, Day 28, the gap, grading day, start-date changes, month boundaries and DST; content check runs in CI.

## M3: Phase 1 experience

- **M3-1 Home (Today).** Chosen card, today's session card, Reset now pill, 28-stone progress, Welcome back, "before start" countdown with Day 1 preview.
- **M3-2 Inspired by Others page.** Template A in `docs/DESIGN.md`, `VideoTile` click-to-load facade (`youtube-nocookie`, reviewed clips only, offline message), question card, truth card, Write a line sheet.
- **M3-3 Let God Speak page.** Template B, verse fallback, quick taps, text box, Save.
- **M3-4 Reset (Ball · Blow · Next).** Night mode, breath ring timing 2 s / 4 s / 1 s, reduced-motion fallback with text cues, "One more rep". Opens from Home in under 2 seconds.
- **M3-5 Days list.** Weeks with titles and big ideas, locked/unlocked tiles, open any unlocked day.
- **M3-6 Journal.** List and detail, grouped by week, privacy note.

Done when: a full day (Home → session → Next play → Reset → "Stone gathered") works offline except the video; e2e tests cover both day types; Lighthouse PWA and accessibility checks pass; screens match `design/` references.

## M4: Settings, onboarding and safety

- **M4-1 Welcome and onboarding.** What the app is; private by default; athlete picks his in-app name; Shortcuts reminder guide.
- **M4-2 Parent Settings (PIN).** Start date, grading date, training days, game day, Preview any day, Reset app (double confirm). Note in UI: the PIN is a convenience lock, not security.
- **M4-3 Backup.** Export/import JSON (exclude PIN hash).
- **M4-4 Stones screen.** Reset card and the Goliath and Next shot play cards (static content from `config.json`).

Done when: changing the start date in Settings immediately changes Today and the Days list; export → reset app → import restores journal and progress.

## M5: Season Mode (Phase 2), after Phase 1 ships

- **M5-1 Season placeholder.** Home switches to Season mode on `gradingStart`; shows today's day type (training / game / rest) and "Coming soon".
- **M5-2+** Lock in practice, Lock in game day, post-game reflection, rest-day verses, family huddle (see `content/phase2.json`).
