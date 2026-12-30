# CLAUDE.md: NEXT PLAY

Read `SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DATA_SCHEMA.md`, `docs/DESIGN.md`, `docs/STONES.md` and `docs/MILESTONES.md` before changing code. Visual references are in `design/` (exports of the 21 mockup screens; screens 22-25 are specified in `docs/DESIGN.md` only). `SPEC.md` wins if anything disagrees.

## Product rules (do not break without a decision from the parents)

1. No streaks, missed-day counts, or anything that resets to zero. Totals only go up. A Lock in or Reflect that wasn't done disappears at the end of the day and is never listed as missed.
2. No shame or guilt copy. Returning after 3+ days away shows "Welcome back. Next play." once.
3. Count attempts and controllables, never points, wins or makes. Reflect shows "Target 3 · you logged 1. That's still a rep.", never "missed".
4. Worth before work: every session and every Today screen opens with a "Chosen" line before any task.
5. Faith is never tracked or scored: no verse streaks, no devotion counts, no "days in the Word".
6. Private by default: there is no parent view of journal entries, moods, Reflect answers or whether a routine was done. Parents only change settings and see the car-ride card.
7. No personal data in the repo, issues or PRs: no real names, journal text or health details. User data lives only in IndexedDB on the device, except what rule 23 allows.
8. No analytics, ads, trackers or third-party scripts. The only third-party requests allowed are the reminder sender (rule 23) and the YouTube privacy-enhanced player (`https://www.youtube-nocookie.com/embed/...`), created **only after the user taps play**, and only for clips with `"reviewed": true`.
9. Offline-first: every screen except video playback works in Airplane mode.
10. No single session over 10 minutes. **Reset now** opens the SOS screen in under 2 seconds from Today or Stones and asks nothing.
11. **SOS resets are never logged or counted**: they don't touch Resets, Giants faced, the journal or any record that SOS was opened.
12. The rough day routine shows no numbers, targets or totals. "I'll go find Mum or Dad" sends nothing and notifies no one.
13. Never link faith to results (no "trust God and you'll win"; a loss is never framed as weak faith).
14. Core language: Chosen, Giants, Goliath, Stones (his Five Stones), Choose God's way, Today's play, Lion & bear, Slingshot, Inspire · Lock in · Reflect, Huddle, Days done. "Stones" never means days opened. The reset is exactly **"Ball it up · Blow it out · Next"** (short form "Ball · Blow · Next"): squeeze a fistful of shorts or the ball with a double breath in through the nose; let go and blow out slowly through the mouth (at least twice as long as the breath in); eyes up and say "Next". The silent desk version keeps the same names and breathing: squeeze the pen tight on the breath in, loosen the grip on the slow breath out, then circle the slipped step and go to the next question. Never call it a quick puff; the squeeze is never a punch.
15. **Scripture is the Berean Standard Bible (BSB) only**, copied exactly from `content/*.json`. Never retype, paraphrase or "fix" verse text in code, and never add another translation. Every verse shows its reference and `· BSB`. Excerpts must be exact substrings (see SPEC §7, Scripture text).
16. Lock in and Reflect are before and after only. Nothing in the app is used during a practice or game.
17. Plain, concrete language for a 13-year-old boy; one instruction per screen; no poster slogans; no meme slang unless the content file says so.
18. Use only the dark tokens in `docs/DESIGN.md` (permanent dark mode, no light theme). No red anywhere, including errors. Text contrast at least 4.5:1. Honour `prefers-reduced-motion`. Touch targets at least 44 px.
19. Content lives in `content/*.json` and is validated at build time. Never hard-code dates, verses, questions, stones or clip IDs in components.
20. **Stones anchor; they never score.** Never count, tick, rate, streak or chart his stones or his plays, never show "did you live your stones", and never suggest his stones make him chosen or help him win. Changing a stone is never framed as failing. His own stones and his Thank lines are private journal data.
21. **Today's play is an invitation, not a task list.** Do it has no checkbox on the day page; the Yesterday's play card shows once a day, offers Did it · Not yet, and Not yet saves nothing and never says "missed".
22. **Two independent streams.** The 28-day book has no dates and no locks: any day, any order. Habits (Lock in, Reflect, Season Inspire, stone check, Huddle) follow the parents' dates and week only. Neither may depend on the other.
23. **Reminders are opt-in and know only the week.** The sender (`docs/REMINDERS.md`) may hold the push address, time zone, season dates and practice, game, Huddle and morning times, and nothing else. Nothing is sent before he turns them on. Reminders never land during a practice or game, open with worth before any task, and never say what wasn't done.

## Engineering rules

- Stack: Vite + React + TypeScript (strict), React Router `HashRouter`, Dexie (IndexedDB), Zod, vite-plugin-pwa, Vitest, Playwright.
- GitHub Pages compatible only: static output in `dist/`, relative asset paths (`base: './'`), hash routes. The only server code is the reminder sender in `sender/` (Cloudflare Worker, no npm dependencies).
- All date logic goes through `src/lib/dates.ts` (calendar-date strings `YYYY-MM-DD`, no UTC drift). All day-type logic goes through `src/lib/schedule.ts`. Unit-test both, including DST and month boundaries, the preseason → Season transition, and the Huddle and Reflect unlock times.
- One routine engine (`src/engine/`): Inspire, Lock in and Reflect are built from shared step components; the day type picks which moments show. Don't fork a second engine for Season mode.
- Keep components small; content-driven templates (`InspirationDay`, `ScriptureDay`, `RestDay`) render any day from JSON.
- Every PR: `npm run lint && npm run typecheck && npm test -- --run && npm run content:check && npm run build` must pass.
- One PR per milestone (all its items together). Keep the description short: three bullets on what changed, plus how to test it on an iPhone.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the build locally |
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright tests (includes an offline test and the SOS timing test) |
| `npm run content:check` | Validates `content/*.json` against the Zod schemas; fails on missing verse text, a translation other than BSB, an excerpt that isn't an exact substring, or the same reference with different text in two places; warns about unreviewed clips |
| `npm run lint` / `npm run typecheck` | ESLint / `tsc --noEmit` |
