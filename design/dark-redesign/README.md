# Next Play dark redesign (22 Dec 2026)

The parents approved a new look for the whole app: **permanent dark mode**, a **scenic image for each section**, **16:9 video cards**, and **design tokens** that every component uses. This folder is the whole handoff. Nothing here is imported by the app as it stands.

| Path | What it is |
| --- | --- |
| `tokens.css` | The new token set. It replaces the Sky Blue tokens in `src/styles/tokens.css`. |
| `scenes/*.webp` | Ten scene images, 1280 × 720, about 20-35 KB each. Custom-made for Next Play, no licence limits. |
| `screens/*.dc.html` | Reference source for 12 phone screens (390 × 844) and a token sheet. They were built in a design tool, so read them as markup for layout, spacing and copy; don't import them. Every colour and size in them is a `var(--np-…)` from `tokens.css`. |

The mockup was made from the live app at commit 09c44bf. Where a screen here and the live app disagree on **content or behaviour**, the live app and `SPEC.md` win. This redesign changes the look only.

## What stays exactly as it is

- Every route, screen, flow, data model, Dexie table, setting and content file.
- All product rules in `CLAUDE.md`, except rule 18's palette (see below). No streaks, no red, 44 px targets, Reduce Motion, BSB only, SOS never logged, privacy.
- All copy, except the small changes listed under "Copy changes".
- The YouTube rule: no request to YouTube until he taps play. **Video thumbnails are the local scene images, never YouTube thumbnails.**

## Tokens

Use `tokens.css` as `src/styles/tokens.css` (keep the file name). Map the old names to the new ones in every CSS module, then delete the old names.

| Old | New |
| --- | --- |
| `--bg` | `--np-bg` |
| `--card` | `--np-surface-1` |
| `--surface` (tinted cards, inputs, chips) | `--np-surface-2`, or `--np-accent-soft` for selected and soft "truth" cards |
| `--line` | `--np-border-strong` on controls, `--np-border` on dividers |
| `--ink` | `--np-text` |
| `--muted`, `--muted-2` | `--np-text-2` (`--np-text-3` only for 12 px+ meta) |
| `--primary`, `--primary-ink`, `--sky-*`, `--night-accent` | `--np-accent` (text on it: `--np-on-accent`) |
| `--sage` | `--np-success` |
| `--celebrate` | `--np-warm` |
| `--night-bg`, `--night-card`, `--night-line`, `--night-text`, `--night-muted` | `--np-night`, `--np-surface-2`, `--np-border`, `--np-text`, `--np-text-2` |
| `--radius-card`, `--radius-button`, `--radius-chip`, `--radius-pill` | `--np-radius-lg`, `--np-radius-pill`, `--np-radius-pill`, `--np-radius-pill` |
| `--font-ui`, `--font-display` | `--np-font-ui`, `--np-font-display` |

New: `--np-font-scripture` (**Source Serif 4** for verse text and the Huddle question; add `@fontsource/source-serif-4`, pinned, weights 400 and 600 plus 400 italic, like Inter today; no Google Fonts CDN), the type scale `--np-size-*` in rem, `--np-space-*`, `--np-shadow-1/2`, `--np-scrim`, `--np-video-ratio`.

Dark only: set `color-scheme: dark`, `<meta name="theme-color" content="#0A0F16">` and the PWA manifest `theme_color` and `background_color` to `#0A0F16`. No light mode, no theme switch, no `prefers-color-scheme` branch. The old night mode (`useNightBody`) becomes `--np-night` on SOS, Reset rep and the Drill.

Contrast (all checked): text 15.97:1, text-2 8.73:1, text-3 6.29:1, accent 9.40:1 on `--np-surface-1`; on-accent 10.06:1; control edges (`--np-border-strong`) 3.45:1.

## Scenes

Copy `scenes/*.webp` to `public/scenes/` (relative paths, `base: './'`) and add `webp` to the PWA precache `globPatterns` so they work offline. Put the mapping in content, not components (rule 19): add a `scenes` map to `content/config.json` and validate it in the Zod schema.

| Scene | Used on | `object-position` |
| --- | --- | --- |
| `chosen` | Chosen card on Today, Days hero, Week 1 banner, Truth card on day pages | `50% 70%` |
| `giants` | Week 2 banner, Lock in battle card | `50% 40%` |
| `getup` | Week 3 banner, default Inspire video thumbnail | `50% 50%` |
| `stones` | Stones hero, Week 4 banner | `50% 70%` |
| `court` | Lock in hero and Today row | `50% 35%` |
| `lake` | Reflect hero and row, SOS background, Drill card on Stones | `40% 45%` |
| `home` | Huddle hero and Today row | `33% 60%` |
| `sea` | Rough day hero and Today row | `50% 50%` |
| `road` | Car-ride card hero | `50% 60%` |
| `forest` | Journal hero, "Big test" row | `55% 40%` |

Video thumbnails use the scene of the clip's week (Chosen → `chosen` or `getup`, Giants → `giants`, Get back up → `getup`, Stones and the battle → `stones`); the screens vary `object-position` so neighbours don't look the same.

**Text on an image always sits on a gradient.** Hero: `linear-gradient(180deg, rgba(10,15,22,.35) 0%, rgba(10,15,22,.2) 28%, rgba(10,15,22,.86) 64%, #0A0F16 100%)`, text anchored to the bottom 40%. Image card: `var(--np-scrim)`, text anchored to the bottom. Use `--np-image-text` and `--np-image-text-2` there. Images get `alt` text unless they're decoration inside a labelled control.

## Shared components (new or changed)

- **Hero header** (Lock in, Reflect, Huddle, Days, Stones, Journal, Rough day, Car-ride): full-bleed scene 260-380 px tall, gradient as above, glass back button top-left (44 px, `rgba(7,11,18,.55)`, 1 px `rgba(255,255,255,.22)` border, blur 10 px), kicker label, `--np-size-display-xl` title, optional one-line subtitle.
- **Image card** (Chosen card, Truth card, Battle card): radius `--np-radius-xl`, scene behind, `--np-scrim`, label, Scripture text in `--np-font-scripture` 22-26 px, italic BSB excerpt, `{ref} · BSB`. Keep card button sits under the image card on day pages.
- **Video card** (replaces `VideoTile`'s idle state): `aspect-ratio: 16 / 9`, `--np-radius-lg`, scene image `object-fit: cover`, a light bottom gradient, a centred 60 px play disc (`rgba(7,11,18,.6)`, 1.5 px `rgba(255,255,255,.4)` border, white triangle), a **length badge** bottom-right (`rgba(7,11,18,.86)`, white 12 px 600, tabular numbers, radius 6, padding 3 × 7), and the title (17 px 600) and one-line subtitle (13 px `--np-text-2`) **under** the image, with an optional stone tag pill. The whole image is one `<button aria-label="Play {title}, length {m:ss}">`. Tapping it still swaps in the youtube-nocookie iframe in the same 16:9 box. Offline or unreviewed clips keep today's message, inside the same 16:9 box. **Length:** add optional `durationSeconds` to the `Clip` schema; when it's missing, hide the badge (the mockup shows "--:--" only because the real lengths weren't checked). Don't fetch lengths from YouTube.
- **Thumb row** (Today's Lock in, Reflect, Huddle, Rough day and test rows; Rough day's breath row): 52 px rounded scene thumbnail, 17 px title, 13 px context, chevron, or a lock icon with an accessible label when Reflect is still locked.
- **Tab bar:** `--np-surface-1` at 94% with a 16 px backdrop blur, 1 px `--np-border` top. Each tab has an icon and a 12 px label; the active one has a 56 × 30 `--np-accent-soft` pill behind the icon, `--np-accent` colour and 700 weight (fix 6). Icons are inline stroke SVGs (house, calendar, play, two stones, book); no icon font.
- **Reset button:** a floating pill above the tab bar on Today and the tab screens: `--np-surface-3`, 1 px `--np-border-strong`, `--np-shadow-2`, breath icon in `--np-accent`, "Reset". It replaces the full-width bar, so it no longer covers content; give scroll areas 110 px bottom padding. It still opens `#/sos` in one tap (rule 10).
- **Chips:** 44 px, pill, `--np-surface-2` with 1 px `--np-border-strong`; selected = 2 px `--np-accent` border on `--np-accent-soft`, `--np-accent` 600 text (fix 4).
- **Stepper:** 48 px round buttons on `--np-surface-2` with a 1 px `--np-border-strong` edge and `--np-accent` icons (fix 5).
- **Buttons:** primary = `--np-accent` pill, `--np-on-accent` text, 54 px. Secondary = transparent with 1 px `--np-border-strong`. Text button = no background, `--np-accent` 600, 44 px tall (fix 2: `.link` buttons get `background: none; border: 0; font: inherit`).
- **Labels:** one style everywhere: Inter 12 px 700, uppercase, 0.08em tracking, `--np-accent` (fix 7: section `<h2>` labels must not inherit Barlow Condensed).
- **Cards:** `--np-surface-1`, 1 px `--np-border`, `--np-radius-lg`, `--np-shadow-1`. Card and row titles are `--np-text` (fix 3).

## Screen by screen

1. **Today (`#/`):** date, "Hey [Name]" title and a 44 px gear (top right) that opens Settings behind the PIN, replacing the "Settings (parents)" link. Chosen image card (`chosen`). "Today" heading with "Day 1 of 28" and the 28 small progress dots (no streak). On an Inspired by Others day the Inspire moment is a **video card** linking to the day page; on a Hear God Speak day it's an image card with the day title. Below: the day's moment rows (Lock in, Reflect, Huddle) as thumb rows in one group card, totals (Days done, Giants faced) as two stat tiles, then Rough day and Big test thumb rows. Floating Reset button. Season mode Today uses the same parts.
2. **Day page (`#/day/:n`):** a stepper with a 6-segment progress bar and "n of 6": Watch (video card, story) → Question (two answers; after a pick, one line of feedback: "That's it…" or "He says: …", no red, no score, fix 9) → Truth (image card, Keep card) → Today's play (Say it, Thank input, Do it with a basketball glyph, not a radio-like target, fix 8) → Reset rep → Done. Back and Next are fixed at the bottom. Keep the Stone moment step between the day page and the reset rep on stone days, and keep every existing route: the stepper may live inside the day page, but `#/day/:n/stones`, `/reset` and `/done` must still open their step directly. Hear God Speak days use the same stepper with their own steps (Read it slowly, Pray card).
3. **Reset rep and SOS (`#/day/:n/reset`, `#/sos`):** `--np-night` (SOS shows the `lake` scene under a heavy gradient). Step names Ball it up · Blow it out · Next are **plain text with the active one underlined**, not boxes. The ring word and the line under it always match the current step. "Next" moves through the three steps; only after Next does "I'm good. Next play." show (the old single tap skipped the breathing). "Still rough" stays. Close button uses the glass style, never a white circle.
4. **Lock in (`#/lockin/:kind`):** `court` hero with kicker ("Before the game · 9 min"), title and the body line, with tip-off time in the subtitle (not a pill in the top bar). Step cards: controllable chips plus a "Write my own" text button, target stepper, play card row (ink title), Picture it chips and script, Battle card as an image card (`giants`), reset rep steps as readable numbered rows on the card (today they're dark text on navy and can't be read). Primary "Lock in. Go play." fixed at the bottom.
5. **Reflect (`#/reflect/:kind`):** `lake` hero. When it's still locked, show it (don't redirect to Today) with a note at the top: "Opens at 8:00 pm, two hours after tip-off." Chips for How did it go and Did you do it; "Rough one" shows a thumb row into Rough day. Reps stepper with **one** target line ("Target 3 · you logged 2. That's still a rep."). Lion & bear input with a one-line explanation. Breath prayer on an `--np-accent-soft` card, not a button.
6. **Huddle (`#/huddle`):** `home` hero, the question on a `--np-surface-1` card in Scripture type with a warm label, not a button (fix 8). "We talked".
7. **Days (`#/days`):** `chosen` hero "Building your slingshot". A progress card: Day x of 28, the dots, when the next day opens (replaces "open any day"), and a legend (stone glyph = Stone day, lock = Opens later). Each week is a card with a scene banner (week title and line on it) and a **list of its days with titles** (40 px number circle, title, Story or Verse · minutes, Stone day tag, lock or chevron). This replaces the 44 px tiles with 10 px labels (fix 10).
8. **Videos (`#/videos`):** week filter chips, then video cards grouped by week, each with its stone tag (stone glyph + name) when the day has one. A clip without a stone shows "Day n" in an outline pill instead of a stone-style tag.
9. **Stones (`#/stones`):** `stones` hero. My 5 stones card with five dashed `--np-border-strong` slots and the Day 7 line. "The 12 stones" as a horizontal swipe strip of stone tiles (instead of 12 tiles at once). A Drill card on the `lake` scene with one button (the duplicate "Reset now" in the card is gone; the floating Reset button covers it). Totals, My plays (ink titles), an outlined "Write my own play", Kept cards.
10. **Journal (`#/journal`):** `forest` hero with "Private · only you can read this". My Stones card with "Look ahead" until Day 7 (not "Pick my stones"). Filter chips. Empty state with "Write a line". Today's journal prompt on a soft card in Scripture type. "Back up" moves to Settings only.
11. **Rough day (`#/rough`):** `sea` hero, "No stats today". Feeling chips (not saved), One long breath row, What's still true soft card, "I'll go find Mum or Dad", "I'm OK for now", and a quiet last line: "No one around? Kids Helpline 1800 55 1800. Free, any time." as a `tel:` link (Australian helpline; put the text and number in `content/moments.json`, not the component).
12. **Car-ride card (`#/settings/car-ride`, behind the PIN):** `road` hero. "Your first words" as a stacked card (label above, quote below in Scripture type; fixes the invisible label, fix 1). The three steps in one card, with the two questions **inside** step 3. This week's Huddle question as a thumb row. Privacy line.

Screens not in the mockup (Welcome, setup, Welcome back, Done, Stone moment, Stone detail, My Stones editor, Stone check, Play card, Rest day, Drill, Settings) get the same tokens and components with their current layout. Settings: give "Reset app" its own secondary style lower down with space above it.

## The 10 review fixes (all must land)

1. Car-ride "Your first words" label invisible → stacked card, readable label.
2. `.link` buttons ("Write my own", "Swap", reset "Cancel") render as grey browser buttons → text button style.
3. Card titles grey (`.momentWhite span` catches the wrapper) → titles use `--np-text`.
4. Input, chip and empty-slot borders under 3:1 → `--np-border-strong`.
5. White −/+ steppers on white → surface-2 with an edge.
6. Tab bar shows the active tab by colour only, 11 px text → icon, pill, bold, 12 px.
7. Section `<h2>` labels pick up Barlow Condensed → one Inter label style.
8. "Do it" target looks tappable; breath prayer and Huddle question look like buttons → basketball glyph; soft cards.
9. Quiz gives no feedback → one line after a pick.
10. Small fixed-px text ignores Larger Text → 12 px minimum and rem sizes (`html { font: -apple-system-body; }` is in `tokens.css`; check every screen at the largest text size).

## Copy changes

Only these: "Reset now" bar label becomes the "Reset" pill; Days kicker becomes the next-opening line; Reflect locked note; Kids Helpline line; Journal "Look ahead"; Lock in body line moves into the hero. Everything else is word for word from `content/*.json`.
