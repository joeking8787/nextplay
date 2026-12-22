# NEXT PLAY: Developer Handover Pack

This folder is everything Claude Code needs to build **NEXT PLAY**, a private, offline-first web app (PWA) that helps a youth basketball player build a faith-anchored identity, five chosen values (his Five Stones) and healthy ways to respond to failure. It is deployed as a static site on **GitHub Pages**.

> **Privacy first.** This pack goes into a **public** repository. It describes the product, not the athlete. Do not add names, health information, counselling history or journal content to the repo, issues or pull requests. All personal data lives only in the athlete's browser storage.

## What's in the pack

| File | What it is |
| --- | --- |
| `PROMPT_FOR_CLAUDE_CODE.md` | The message to paste into Claude Code to start the build |
| `PROMPT_FIVE_STONES.md` | The message to paste into Claude Code to add the 22 Dec 2026 enhancements (Five Stones, Today's play, rewritten 28 days) to a build that has already started |
| `CLAUDE.md` | Standing rules Claude Code must follow on every change |
| `SPEC.md` | Product spec: the three moments (Inspire, Lock in, Reflect), day types, phases, start-date logic, hard moments, UX flow, routes, page templates, Scripture rules |
| `docs/ARCHITECTURE.md` | Tech stack, routing, the routine engine, storage, PWA, YouTube embedding, file tree |
| `docs/DATA_SCHEMA.md` | Data model for content, settings, totals, routines and journal storage, plus the backup file format |
| `docs/DESIGN.md` | Sky Blue design tokens and layout specs for the 21 mockup screens plus screens 22-25 (Five Stones) |
| `docs/STONES.md` | The Five Stones and Today's play: what they are, when they appear, why, and the data |
| `docs/MILESTONES.md` | Build order with "done when" checklists, ready to turn into GitHub issues |
| `docs/CONTENT_REVIEW.md` | What the parents check before launch (clips, verse choices, wording) |
| `docs/VERSE_CHECK.md` | Every Bible reference in the app, where it's used, and what changed when it was checked against the BSB |
| `content/config.json` | Season dates and defaults (all configurable in the app), the reset steps, Bible translation and attribution |
| `content/phase1.json` | The 28-day "Building Your Slingshot" Inspire schedule, fully seeded with BSB text, a stone spotlight and Today's play for every day |
| `content/stones.json` | The 12 preselected stones, the stones intro and the stone-moment copy |
| `content/phase2.json` | Season mode content: rest-day verses, game-day cards, Huddle questions |
| `content/moments.json` | Lock in, Reflect, play cards, SOS, rough day, car-ride card and Chosen lines |
| `design/README.md` | How to export the mockup screens into `design/` |
| `.github/workflows/deploy.yml` | GitHub Actions workflow for Pages deployment |

## How to use it

1. Create a new public GitHub repo, for example `next-play`.
2. Copy every file in this pack into the repo root, keeping the folders. Commit to `main`.
3. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Export the 21 screens from the "Next Play app screens" design canvas (**Share → Export → PNG**) into `design/` and commit them. Claude Code uses them as visual references. See `design/README.md` for file names.
5. Open Claude Code on the repo and paste the contents of `PROMPT_FOR_CLAUDE_CODE.md`.
6. Review each pull request against `docs/MILESTONES.md`, then merge.
7. Before the start date, work through `docs/CONTENT_REVIEW.md` (watch Day 3's clip, check each clip day's story against its clip, and read the three Bible devotions).

## Key dates (defaults, all configurable in the app)

| Event | Date |
| --- | --- |
| Phase 1 "Building Your Slingshot" Day 1 (default) | Sunday 31 January 2027 |
| Pre-season training starts (3x weekly): Lock in and Reflect appear on training days | Monday 1 February 2027 |
| Phase 1 Day 28 | Saturday 27 February 2027 |
| Grading games start = Season mode Day 1 | Sunday 28 February 2027 |

To run an early pilot, set an earlier start date in Settings. Everything recalculates.

## Bible text

All Scripture in the app is from the **Berean Standard Bible (BSB)**, which was dedicated to the public domain on 30 April 2023, so the exact text can ship in this public repo.

> The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain.
