# Paste this into Claude Code

You are building **NEXT PLAY**, a static, offline-first PWA deployed to GitHub Pages from this public repository.

Before writing code, read in this order: `CLAUDE.md`, `SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DATA_SCHEMA.md`, `docs/DESIGN.md`, `docs/STONES.md`, `docs/MILESTONES.md`, then `content/*.json`. Use the 21 screen exports in `design/` as visual references; the "SMILE AT THE GIANT" screen is the template for every Inspire day.

Non-negotiables (details in `CLAUDE.md`):
- GitHub Pages only: Vite + React + TypeScript, `HashRouter`, `base: './'`, no server code. The deploy workflow is already in `.github/workflows/deploy.yml`.
- One routine engine with three moments, **Inspire · Lock in · Reflect**. The day type (`training`, `game`, `rest`, plus the Sunday `huddle` overlay) decides which moments show on Today (SPEC §2). Lock in and Reflect are part of Phase 1 from `preseasonStart`, and Season mode is a working mode, not a placeholder.
- Never hard-code dates. Dates come from Settings, falling back to `content/config.json` (default Phase 1 start = grading start minus 28 days = 2027-01-31). Implement the schedule exactly as in SPEC §4 with calendar-date arithmetic and full unit tests.
- All user data (settings, totals, journal, kept cards, his own plays) lives in IndexedDB (Dexie) on the device. Nothing personal in the repo, issues or PRs. No analytics or third-party scripts.
- YouTube only via the click-to-load `youtube-nocookie.com` facade, and only for clips with `"reviewed": true`.
- Every screen except video works offline. **Reset now** opens SOS in under 2 seconds and SOS logs nothing.
- Scripture is the BSB, rendered exactly from `content/*.json`. Never type verse text into components.
- The reset is exactly "Ball it up · Blow it out · Next". No streaks, no guilt copy, never link faith to results.
- The **Five Stones** and **Today's play** (`docs/STONES.md`, milestone M7) are part of v1. Stones anchor his choices; they are never scored or counted.

Work milestone by milestone from `docs/MILESTONES.md`, one PR per item, starting with **M1-1**. In each PR description: what changed, how to test it on an iPhone (Safari → Share → Add to Home Screen), and the "done when" items you checked. Make sure `npm run lint && npm run typecheck && npm run content:check && npm test -- --run && npm run build` pass before opening each PR.

If anything in the docs conflicts or is unclear, stop and ask in the PR rather than guessing. `SPEC.md` wins over the other docs.

Start now with M1-1, then M1-2 and M1-3.
