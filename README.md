# NEXT PLAY: Developer Handover Pack

This folder is everything Claude Code needs to build **NEXT PLAY**, a private, offline-first web app (PWA) that helps a youth basketball player build a growth mindset and a faith-anchored identity. It is deployed as a static site on **GitHub Pages**.

> **Privacy first.** This pack goes into a **public** repository. It describes the product, not the athlete. Do not add names, health information, counselling history or journal content to the repo, issues or pull requests. All personal data lives only in the athlete's browser storage.

## What's in the pack

| File | What it is |
| --- | --- |
| `PROMPT_FOR_CLAUDE_CODE.md` | The message to paste into Claude Code to start the build |
| `CLAUDE.md` | Standing rules Claude Code must follow on every change |
| `SPEC.md` | Product overview, phases, start-date logic, UX flows, page templates |
| `docs/ARCHITECTURE.md` | Tech stack, routing, storage, PWA, YouTube embedding, file tree |
| `docs/DATA_SCHEMA.md` | Data model for content, settings and journal storage |
| `docs/DESIGN.md` | Sky Blue design tokens and screen-by-screen layout specs |
| `docs/MILESTONES.md` | Build order with acceptance criteria, ready to turn into GitHub issues |
| `docs/CONTENT_REVIEW.md` | What the parents must check before launch (clips, verse text) |
| `content/config.json` | Season anchors and defaults (start date is configurable) |
| `content/phase1.json` | 28-day "Building Your Slingshot" schedule, fully seeded |
| `content/phase2.json` | Season / Game Mode templates (roadmap) |
| `.github/workflows/deploy.yml` | GitHub Actions workflow for Pages deployment |

## How to use it

1. Create a new public GitHub repo, for example `next-play`.
2. Copy every file in this pack into the repo root, keeping the folders. Commit to `main`.
3. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Export the design screens from the "Next Play app screens" design canvas (**Share → Export → PNG**) into `design/` and commit them. Claude Code uses them as visual references.
5. Open Claude Code on the repo and paste the contents of `PROMPT_FOR_CLAUDE_CODE.md`.
6. Review each pull request against `docs/MILESTONES.md`, then merge.
7. Before the start date, complete `docs/CONTENT_REVIEW.md` (preview every clip, add verse text).

## Key dates (defaults, all configurable in the app)

| Event | Date |
| --- | --- |
| Phase 1 "Building Your Slingshot" Day 1 (default) | Sunday 31 January 2027 |
| Pre-season training starts (3x weekly) | Monday 1 February 2027 |
| Phase 1 Day 28 | Saturday 27 February 2027 |
| WABL grading games start = Phase 2 Day 1 | Sunday 28 February 2027 |

To run an early pilot (for example before a holiday), set an earlier start date in Settings. Everything recalculates.
