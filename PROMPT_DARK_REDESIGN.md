# Paste this into Claude Code (dark redesign, 22 Dec 2026)

The parents approved a new look for NEXT PLAY: permanent dark mode, a scenic image for each section, 16:9 video cards and design tokens throughout. The full handoff is on the branch **`claude/next-play-dark-redesign`**, in `design/dark-redesign/`:

- `design/dark-redesign/README.md`: the spec. Tokens and the old-to-new mapping, the scene map, every shared component (hero, image card, video card, thumb row, tab bar, Reset pill, chips, stepper, buttons, labels), what changes on each of the 12 screens, the 10 review fixes and the only copy changes.
- `design/dark-redesign/tokens.css`: the new tokens. It becomes `src/styles/tokens.css`.
- `design/dark-redesign/scenes/*.webp`: ten 1280 × 720 scene images. They go in `public/scenes/`.
- `design/dark-redesign/screens/*.dc.html`: reference markup for the 12 screens and a token sheet. Read them for layout, spacing and copy; don't import them.

Work on that branch (check it out; it is one commit ahead of `main`, design files only). Before you start, check for open PRs and for anything on `main` newer than 09c44bf, and merge `main` into the branch if it moved, so nothing from M1-M7 or the Videos tab is lost.

Read `CLAUDE.md`, `SPEC.md`, `docs/DESIGN.md`, `docs/MILESTONES.md` and `design/dark-redesign/README.md` first. This is a **look-only** change: keep every route, flow, data model, setting, content field and product rule. The one rule that changes is the palette in `CLAUDE.md` rule 18, which the parents decided.

Do it as milestone **M8: Dark redesign**, one PR for the whole milestone:

- **M8-0 Docs first.** Add M8 to `docs/MILESTONES.md` (items below and "done when"). Rewrite the Tokens and Shared components sections of `docs/DESIGN.md` from the spec, and add the scene map and the video card. Change `CLAUDE.md` rule 18 to "Use only the dark tokens in `docs/DESIGN.md` (permanent dark mode, no light theme)…", keeping the no-red, contrast, motion and touch-target parts. Add `design/dark-redesign/` to the `design/README.md` table and add a short change log entry at the top of `SPEC.md`.
- **M8-1 Tokens and fonts.** Replace `src/styles/tokens.css`, map every old variable in `base.css` and the CSS modules, delete the old names, add `@fontsource/source-serif-4` (pinned) for Scripture, set `color-scheme: dark`, the theme colour and the PWA manifest colours to `#0A0F16`, and move sizes to rem with a 12 px floor. Fold `useNightBody` into the night token.
- **M8-2 Content for scenes and clip lengths.** Add the `scenes` map to `content/config.json` and optional `durationSeconds` to the `Clip` schema (badge hidden when missing; never fetch it from YouTube). Copy the WebP scenes into `public/scenes/` and add them to the PWA precache. Extend `content:check` so every scene key resolves to a file. Put the Kids Helpline line in `content/moments.json`.
- **M8-3 Shared components.** Hero header, image card, video card (idle state of `VideoTile`, same click-to-load iframe), thumb row, tab bar with icons, floating Reset pill, chips, stepper, button and label styles.
- **M8-4 Screens.** The 12 screens in the spec (Today, Day page stepper, Reset rep and SOS, Lock in, Reflect, Huddle, Days, Videos, Stones, Journal, Rough day, Car-ride card), then the same tokens and components on every other screen. Keep `#/day/:n/stones`, `/reset` and `/done` working as direct links.
- **M8-5 Checks.** Every one of the 10 review fixes in the spec, verified one by one.

Done when:
- [ ] No old colour variable or hard-coded light colour is left (`grep` for `#f0f8ff`, `#ffffff` backgrounds, `--primary`, `--card`, `--surface`).
- [ ] Every text pair is at least 4.5:1 and every control edge at least 3:1 (list the pairs you checked in the PR).
- [ ] Airplane mode: every screen, scene image and font loads from the cache; only video playback needs the network.
- [ ] No request to YouTube or any other third party before he taps play (Playwright: count requests on Today and Videos).
- [ ] Reset opens SOS in under 2 seconds from Today and Stones, and SOS still logs nothing.
- [ ] At the largest iPhone text size nothing is clipped and no text is under 12 px.
- [ ] Reduce Motion stops the breathing ring and any image or card transitions.
- [ ] Reflect shows its locked note instead of redirecting; the day page quiz gives one line of feedback; the reset rep can't be skipped with one tap.

Make sure `npm run lint && npm run typecheck && npm test -- --run && npm run content:check && npm run build` pass, then open the PR from `claude/next-play-dark-redesign` into `main`. Keep the description short, as `CLAUDE.md` asks: three bullets on what changed, how to test it on an iPhone, and which "done when" items you checked. Add before-and-after screenshots of Today, the day page, Lock in and SOS at 390 px. Don't merge it: the parents review and merge. Use "[Name]" in any screenshot, never a real name.

If the spec and the live app disagree on content or behaviour, the live app and `SPEC.md` win. If anything is unclear, ask in the PR rather than guessing.
