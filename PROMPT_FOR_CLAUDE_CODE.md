# Paste this into Claude Code

You are building **NEXT PLAY**, a static, offline-first PWA deployed to GitHub Pages from this public repository.

Before writing code, read in this order: `CLAUDE.md`, `SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DATA_SCHEMA.md`, `docs/DESIGN.md`, `docs/MILESTONES.md`, then `content/*.json`. Use the PNGs in `design/` as visual references; the "SMILE AT THE GIANT" screen is the template for every Phase 1 day.

Non-negotiables (details in `CLAUDE.md`):
- GitHub Pages only: Vite + React + TypeScript, `HashRouter`, `base: './'`, no server code. The deploy workflow is already in `.github/workflows/deploy.yml`.
- Never hard-code dates. The Phase 1 start date comes from Settings, falling back to `content/config.json` (default = grading start minus 28 days = 2027-01-31). Implement the schedule exactly as in `SPEC.md §3` with calendar-date arithmetic and full unit tests.
- All user data (settings, progress, journal) lives in IndexedDB (Dexie) on the device. Nothing personal in the repo, issues or PRs. No analytics or third-party scripts.
- YouTube only via the click-to-load `youtube-nocookie.com` facade, and only for clips with `"reviewed": true`.
- Every screen except video works offline.
- The reset is exactly "Ball it up · Blow it out · Next". No streaks, no guilt copy, never link faith to results.

Work milestone by milestone from `docs/MILESTONES.md`, one PR per item, starting with **M1-1**. In each PR description: what changed, how to test it on an iPhone (Safari → Add to Home Screen), and the acceptance criteria you checked. Make sure `npm run lint && npm run typecheck && npm run content:check && npm test -- --run && npm run build` pass before opening each PR.

If anything in the docs conflicts or is unclear, stop and ask in the PR rather than guessing.

Start now with M1-1, then M1-2 and M1-3.
