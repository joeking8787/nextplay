# CLAUDE.md: NEXT PLAY

Read `SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DATA_SCHEMA.md`, `docs/DESIGN.md` and `docs/MILESTONES.md` before changing code. Visual references are in `design/` (PNG exports of the mockups).

## Product rules (do not break without a decision from the parents)

1. No streaks, missed-day counts, or anything that resets to zero. Totals only go up.
2. No shame or guilt copy. Returning after a gap shows "Welcome back. Next play."
3. Count attempts and controllables, never points, wins or makes.
4. Worth before work: every session opens with an identity ("Chosen") line before any task.
5. Faith is never tracked or scored: no verse streaks, no devotion counts.
6. Private by default: there is no parent view of journal entries or moods. Parents only change settings.
7. No personal data in the repo, issues or PRs: no real names, journal text or health details. User data lives only in IndexedDB on the device.
8. No analytics, ads, trackers or third-party scripts. The only third-party request allowed is the YouTube privacy-enhanced player (`https://www.youtube-nocookie.com/embed/...`), created **only after the user taps play**, and only for clips with `"reviewed": true`.
9. Offline-first: every screen except video playback works in Airplane mode.
10. No single session over 10 minutes. The Reset opens in under 2 seconds from Home and asks nothing.
11. Never link faith to results (no "trust God and you'll win"; a loss is never framed as weak faith).
12. Core language: Chosen, Giants, Goliath, Stones, Lion & bear, Slingshot. The reset is exactly **"Ball it up · Blow it out · Next"**: squeeze a fistful of shorts with a double breath in through the nose; let go and blow out slowly through the mouth (at least twice as long as the breath in); eyes up and say "Next". Never call it a quick puff; the squeeze is never a punch.
13. Plain, concrete language for a 13-year-old boy; one instruction per screen; no poster slogans; no meme slang unless the content file says so.
14. Use only the Sky Blue tokens in `docs/DESIGN.md`. No red anywhere, including errors. Text contrast at least 4.5:1. Honour `prefers-reduced-motion`. Touch targets at least 44 px.
15. Content lives in `content/*.json` and is validated at build time. Never hard-code dates, verses or clip IDs in components.

## Engineering rules

- Stack: Vite + React + TypeScript (strict), React Router `HashRouter`, Dexie (IndexedDB), Zod, vite-plugin-pwa, Vitest, Playwright.
- GitHub Pages compatible only: static output in `dist/`, relative asset paths (`base: './'`), hash routes, no server code.
- All date logic goes through `src/lib/dates.ts` (calendar-date strings `YYYY-MM-DD`, no UTC drift). Unit-test it, including DST and month boundaries.
- Keep components small; content-driven templates (`InspirationDay`, `ScriptureDay`) render any day from JSON.
- Every PR: `npm run lint && npm run typecheck && npm test && npm run content:check && npm run build` must pass.
- Small PRs, one milestone item each. Describe what changed and how to test it on an iPhone.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the build locally |
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright tests (includes an offline test) |
| `npm run content:check` | Validates `content/*.json`; warns about unreviewed clips and missing verse text |
| `npm run lint` / `npm run typecheck` | ESLint / `tsc --noEmit` |
