# Milestones

Each milestone is one pull request covering all its items; the item IDs (M2-1, M2-2, …) are checklist entries inside it. Turn each milestone into a GitHub issue with the milestone ID as a prefix. **Target: M1–M5 shipped before the Phase 1 start date (now the day he first opens the app)**, because Lock in and Reflect start on Monday 1 February. M6 (Season mode) must ship before Sunday 28 February 2027. For an earlier pilot, ship M1–M3 and set an earlier start date.

## M1: Scaffold and deploy

- **M1-1 Project scaffold.** Vite + React + TS (strict), ESLint, Prettier, Vitest, Playwright (Chromium + WebKit), `HashRouter` with every route in SPEC §6 stubbed, self-hosted fonts, `tokens.css`, CSP meta, `.nojekyll`.
- **M1-2 GitHub Pages deploy.** `.github/workflows/deploy.yml` (provided). `base: './'`.
- **M1-3 PWA.** vite-plugin-pwa, manifest, icons (placeholder: a sky-blue rounded square with "NP" in Barlow Condensed), precache all content.

Done when:
- [ ] The site loads at `https://<user>.github.io/<repo>/` and every route opens without a 404 after refresh.
- [ ] It installs via Safari "Add to Home Screen" and loads in Airplane mode after one visit.
- [ ] CI runs lint, typecheck, tests and build on every PR.

## M2: Content, schedule engine and storage

- **M2-1 Content schemas.** `src/content/schema.ts` (Zod, per `docs/DATA_SCHEMA.md`) for all five content files (including `stones.json`), `load.ts`, `scripture.ts`, and `npm run content:check`.
- **M2-2 Date and schedule logic.** `src/lib/dates.ts`, `src/lib/schedule.ts` per SPEC §4: state, day type, Huddle time, Reflect unlock.
- **M2-3 Today engine.** `src/engine/today.ts`: day → ordered moment cards for Phase 1 and Season mode (SPEC §2 table).
- **M2-4 Storage and totals.** Dexie DB (all tables in DATA_SCHEMA), settings merge with `content/config.json`, `navigator.storage.persist()`, `src/lib/totals.ts` (only goes up).

Done when:
- [ ] `content:check` passes on the shipped content and fails on: an empty verse, a non-BSB translation, an excerpt that isn't an exact substring, the same reference with two different texts.
- [ ] Unit tests pass for: the day before start, Day 1, Day 28, the gap, grading day, a training day before/after `preseasonStart`, a Sunday before/after Phase 1 Day 7, game Reflect before/after tip-off + 2 h, start-date changes, month boundaries and DST.
- [ ] Today-engine tests cover every row of the SPEC §2 day-type table.
- [ ] Totals have no subtract path (test that the API doesn't expose one).

## M3: Phase 1 Inspire

- **M3-1 Today (Phase 1).** Chosen card, Inspire card, totals row, Rough day link, Reset now button, Welcome back (once after 3+ days away), "before start" countdown with Day 1 preview.
- **M3-2 Inspired by Others page.** Screen 6 in `docs/DESIGN.md`: `VideoTile` click-to-load facade (`youtube-nocookie`, reviewed clips only, offline message), question card, truth card with BSB excerpt and Keep card, Write a line sheet.
- **M3-3 Hear God Speak page.** Screen 7: verse card, plain words, quick taps, text box, Save, Keep card.
- **M3-4 Reset rep and Done.** Screens 8 and 9. Breath ring 2 s / 4 s / 1 s, reduced-motion fallback with text cues. Done marks the day done (Days done).
- **M3-5 Days list.** Screen 14.
- **M3-6 Journal.** Screen 16, filters All · Lion & bear · Kept cards.

Done when:
- [ ] A full day (Today → day page → Next play → Reset rep → "Today's rep done" → Today) works offline except the video, for both day types.
- [ ] Every verse on screen matches `content/*.json` exactly and shows `· BSB`.
- [ ] Unreviewed clips never create an iframe (e2e test checks no request to youtube-nocookie.com).
- [ ] Screens match the `design/` references; Lighthouse PWA and accessibility checks pass.

## M4: Hard moments: SOS and rough day

- **M4-1 SOS reset.** Screen 18. Reset now on Today and Stones opens it in under 2 seconds; loops; "I'm good. Next play." returns; "Still rough" → rough day.
- **M4-2 Rough day routine.** Screen 19. Reached from Reflect (Rough one), SOS (Still rough) and the Today link.
- **M4-3 Stones and play cards.** Screens 11 and 15: built-in cards from `config.playCards`, "+1" taps, "My voice", "+ Write my own play", kept cards, reset drill (`#/stones/drill`, counted reps).

Done when:
- [ ] Playwright measures SOS visible < 2 s after tapping Reset now on throttled WebKit.
- [ ] After using SOS, every total and the journal are unchanged, and no IndexedDB write happened (test spies on Dexie).
- [ ] The rough day shows no numbers; "I'll go find Mum or Dad" makes no network request and writes nothing.
- [ ] "+1" on a play card raises Giants faced (and Goliath reps for Goliath) on Today, Stones and Done alike.

## M5: Lock in and Reflect (Phase 1 training days), settings and onboarding

- **M5-1 Lock in.** Screen 10, `practice` and `test` kinds (game kind built here too, used in M6).
- **M5-2 Reflect.** Screen 12, `practice` kind. Logs reps through `totals.addGiants()`; best rep goes to the journal tagged Lion & bear.
- **M5-3 Welcome and setup.** Screens 1–3. Skipping parent setup applies the defaults.
- **M5-4 Parent Settings (PIN).** Screen 17: all dates and days, tip-off, Preview any day, Export/Import (exclude PIN hash), Reset app (double confirm), About with the BSB attribution. Note in UI: the PIN is a convenience lock, not security.
- **M5-5 Car-ride card.** Screen 20.

Done when:
- [ ] With default settings, Today shows Lock in and Reflect on Tue/Thu/Sat from 2 Feb 2027 and not before 1 Feb.
- [ ] Reflect shows "Target 3 · you logged 1. That's still a rep." style lines and never the word "missed".
- [ ] A Lock in or Reflect not done disappears the next day and appears nowhere as missed.
- [ ] Changing the start date or training days in Settings immediately changes Today and Days.
- [ ] Export → Reset app → Import restores totals, journal, kept cards and his plays.

## M6: Season mode (Phase 2), before 28 Feb 2027

- **M6-1 Season Today.** Screen 13: day-type line, short Inspire (kept card first, else `gameDayCards`), Lock in and Reflect cards by day type, totals Giants faced · Goliath reps.
- **M6-2 Game day.** Game Lock in (imagery and battle card), tip-off entry, game Reflect unlocking 2 h after tip-off (default 18:00).
- **M6-3 Rest days.** `#/rest/:date` using the Hear God Speak template from `phase2.restDays`, kept cards first, rotation stored.
- **M6-4 Sunday Huddle.** Screen 21 as an overlay card on Sunday after `huddleFrom` (Phase 1 from Day 7, Season always); "We talked" closes it for the week; the question also shows on the car-ride card.
- **M6-5 After the content runs out.** New-season dates in Settings restart the engine with his plays, kept cards and totals intact.

Done when:
- [ ] On 28 Feb 2027 the app switches to Season mode with no action from anyone.
- [ ] Game Reflect is locked at tip-off + 1 h 59 min and open at tip-off + 2 h.
- [ ] Rest days never repeat a verse until all 12 have shown (kept cards first).
- [ ] Huddle stores no answer; "We talked" is the only thing saved.
- [ ] Setting new season dates keeps all totals, kept cards and plays.

## M7: Five Stones and Today's play (enhancements, 22 Dec 2026)

Spec: `docs/STONES.md`, SPEC §3 and §3a, DESIGN screens 22-25 and the shared components Stone tile, Stone spotlight, Anchor row and Today's play card. **If M2 or M3 are not merged yet, fold M7-1 and M7-2 into them instead of opening separate PRs.** Ship M7 before the Phase 1 start date.

- **M7-1 Content and schema.** Replace `content/phase1.json`, add `content/stones.json`, update `config.json` and `moments.json` from this pack. Zod schemas for the new fields (`stoneId`, `stoneMoment`, `sayIt`, `doIt`, nullable `clip`, optional scripture `truth`, `devotion`, `reading` and `prayer` (Bible devotions on Days 13, 19, 25), no odd/even day-type rule, `habit`, week `david` and `stonesGoal`) and the `Stones` schema; the new `content:check` rules. Rename "Stones gathered" to Days done everywhere (`markDayDone`, Done title "TODAY'S REP DONE").
- **M7-2 Today's play.** `TodaysPlayCard` on both day templates (Say it, Thank, Do it), Scripture Say it lines in curly quotes with `ref · BSB`, Thank saved only if typed, Do it repeated on Done. `YesterdayPlayCard` on Today from Day 2 (once a day; Did it saves a `play` journal entry; Not yet saves nothing).
- **M7-3 Stones data.** Dexie version 2 (`myStones`), `src/lib/stones.ts`, settings `starredStones` and `stonesStatus`, `stones` journal entries, backup `schema: 2` with import of schema 1.
- **M7-4 Stone screens.** Screens 22 (intro), 23 (detail), 24 (My Stones editor, including My own stone) and 25 (check / carry), the `#/day/:n/stones` step between the day page and the reset rep, routes `#/stones/stone/:id` and `#/journal/stones`.
- **M7-5 Stones everywhere else.** Stone spotlight chip on day pages, My 5 Stones on the Stones tab, My Stones card and Stones filter in Journal, stones goal on Days and Done, optional Take a stone step in Lock in, monthly Season stone check card.

Done when:
- [ ] `content:check` fails on a Scripture `sayIt` that isn't an exact substring, an unknown `stoneId`, a stone moment on the wrong day, or a stone without one anchor of each kind.
- [ ] Days 13, 19 and 25 render as Hear God Speak devotions (Read it slowly + Pray card, kicker with "Devotion"); every other odd day is an Inspired by Others clip day.
- [ ] Day 1 shows the stones intro; Day 7 saves 1-5 draft stones (a sixth asks for a swap); Days 14, 21, 24 and 28 show their moment; with no stones yet, those moments open the editor in pick mode.
- [ ] He can add, rename and delete his own stone; it shows "My own stone" and no verse.
- [ ] Nothing anywhere counts, ticks, scores or streaks stones or plays (unit test: no total changes after any stone or play action).
- [ ] Every stone change writes one `stones` journal entry; Export → Reset app → Import restores `myStones`.
- [ ] Yesterday's play shows once a day from Day 2, never says "missed", and Not yet writes nothing.
- [ ] Screens 22-25 meet the accessibility rules (44 px targets, 4.5:1 contrast, no red, reduced motion).

## M8: Dark redesign (22 Dec 2026)

Spec: `design/dark-redesign/README.md` and DESIGN. Look only: every route, flow, data model, setting and product rule stays, except the palette in CLAUDE.md rule 18.

- **M8-0 Docs.** This entry, DESIGN tokens, scenes and components, CLAUDE.md rule 18, `design/README.md`, SPEC change log.
- **M8-1 Tokens and fonts.** New `tokens.css`, Source Serif 4, dark `theme-color` and manifest, old variables gone.
- **M8-2 Content.** `scenes` map, `durationSeconds`, question `answer`, helpline, `content:check` for scene files.
- **M8-3 Shared components.** Hero, image card, video card, thumb row, tab bar, Reset pill, stepper header.
- **M8-4 Screens.** The 12 screens in the spec; every other screen gets the tokens and components.
- **M8-5 Review fixes.** The 10 fixes listed in the spec.

Done when:
- [ ] No old colour variable or hard-coded light colour is left in `src/`.
- [ ] Every text pair is at least 4.5:1 and every control edge at least 3:1, including text over scenes.
- [ ] Every screen, scene and font loads in Airplane mode.
- [ ] No third-party request before he taps play (Playwright on Today and Videos).
- [ ] Reset opens SOS in under 2 seconds from Today and Stones and logs nothing.
- [ ] The largest iPhone text size clips nothing, and no text is under 12 px.
- [ ] Reduce Motion stops the ring and the image and card transitions.
- [ ] A locked Reflect shows its note, the question gives one line of feedback, and one tap can't skip the reset rep.
