# Design

Visual references: `design/` (PNG exports of the "Next Play app screens" canvas). The **Inspiration on demand** mockup ("SMILE AT THE GIANT") is the template for every Phase 1 day.

## Tokens (`src/styles/tokens.css`)

| Token | Hex | Use |
| --- | --- | --- |
| `--bg` | #F0F8FF | App background (day) |
| `--surface` | #E0F2FE | Tinted cards, chips, inputs |
| `--card` | #FFFFFF | White cards |
| `--line` | #BAE6FD | Borders on chips and inputs |
| `--sky-300` | #7DD3FC | Ring glow, decoration (never text on light) |
| `--sky-500` | #0EA5E9 | Breathing ring, progress, icons (never text) |
| `--primary` | #0369A1 | Buttons (white text), selected states, links |
| `--primary-ink` | #075985 | Text on `--surface` pills |
| `--ink` | #0C2A3F | Body text and headings |
| `--muted` | #475569 | Secondary text |
| `--muted-2` | #334155 | Secondary text on tinted cards |
| `--sage` | #3F8F78 | Done ticks, "stone gathered" |
| `--celebrate` | #F59E0B | Milestones only (Day 7, 14, 21, 28), as graphics |
| `--night-bg` | #0B1F33 | Night mode background (Reset, evening) |
| `--night-card` | #132C45 | Night cards |
| `--night-line` | #24476A | Night borders |
| `--night-text` | #E6F4FF | Night text |
| `--night-muted` | #A9C3D9 | Night secondary text |
| `--night-accent` | #7DD3FC | Night buttons and ring |

Type: **Inter** 400/500/600/700 for UI; **Barlow Condensed** 700 for titles, counters and card names. Radii: cards 18–22 px, buttons 16 px, pills 99 px. Spacing: 22 px side padding, 14–16 px vertical gaps. No red anywhere. Motion: 300–600 ms easing; the breath ring animates scale over a 10 s cycle and stops under `prefers-reduced-motion`.

## Template A: Inspired by Others (from the SMILE AT THE GIANT mockup)

Phone width 390 px reference; layout is a single column, top to bottom:

| # | Element | Spec |
| --- | --- | --- |
| 1 | Top bar | Back button (44 px circle, white) left. Right: pill `Needs internet` (`--surface`/`--primary-ink`, 12 px 600) |
| 2 | Kicker | `INSPIRED BY OTHERS · DAY 5 · 3 MIN` 13 px, 600, letter-spacing .08em, uppercase, `--muted` |
| 3 | Title | Barlow Condensed 40 px, line-height 1, `--ink` (e.g. `SMILE AT THE GIANT`) |
| 4 | Video tile | 16:9, radius 22, `--night-bg` with two faint court-line shapes (`#16385A`), centred 64 px `--night-accent` play circle with a 10 px glow ring; bottom-left label `YouTube · tap to play` (12 px, `--night-text` on rgba(11,31,51,.7)) |
| 5 | Clip title + story | Title 17 px 700; story 14 px/1.45 `--muted-2` |
| 6 | Question card | White card, radius 18: prompt 15 px 600; two option buttons (42 px, radius 12); selected = 2 px `--primary` border on `--surface` |
| 7 | Truth card | `--primary` background, white 15 px 500 text; verse line 12 px `#BAE6FD` |
| 8 | Buttons | Two equal columns at the bottom: `Write a line` (white, 52 px) · `Next play` (`--primary`, white text) |

Copy tone (keep): short sentences, second person, concrete. Example (Day 19): kicker "Inspired by Others · Day 19 · 3 min", title "SMILE AT THE GIANT", story "Game 7. Two misses in a row. He smiled on purpose, then kept shooting and finished with 50.", question "After the miss, what did he do next?", options "Stopped shooting" / "Smiled, reset and took the next one", truth "You can smile at a miss because your worth was never on the line. You're chosen." + "The joy of the LORD is your strength. Nehemiah 8:10".

## Template B: Let God Speak

| # | Element | Spec |
| --- | --- | --- |
| 1 | Top bar | Back button only |
| 2 | Kicker | `LET GOD SPEAK · DAY 6 · 2 MIN` (same style) |
| 3 | Title | Barlow Condensed 40 px |
| 4 | Verse card | White card radius 22, padding 20: verse text 21 px/1.4 500 `--ink`; reference + translation 13 px `--muted`. If `text` is empty: "Open your Bible to 1 Samuel 16:7" |
| 5 | In plain words | 15 px/1.45 `--muted-2`, prefixed "In plain words:" in 600 |
| 6 | Prompt | 17 px 600 |
| 7 | Quick taps | Three full-width option buttons (44 px), single select |
| 8 | Text box | Label "Or say it in your own words", textarea 3 rows, radius 14, `--line` border |
| 9 | Buttons | `Save` (white) · `Next play` (`--primary`). Saving shows "Saved. Only you can see this." |

## Other screens (from the mockups)

- **Home (Today):** greeting + date; dark "Reset now" pill top right; Chosen card; today's session card in `--primary` (kicker "Day 5 of 28", title, type, minutes, Start); 28-stone progress row; tab bar (Today, Days, Stones, Journal).
- **Reset (Ball · Blow · Next):** night mode. Three step chips; centre ring (270 px) cycling "BALL IT UP" (2 s, ring grows) → "BLOW IT OUT SLOW" (4 s, ring shrinks) → "NEXT" (1 s); buttons "I'm good. Next play." and "One more rep".
- **Days:** four week sections (title + big idea), 7 day tiles each: number, type icon (play triangle or open book), title; locked tiles at 40% opacity with lock icon; today highlighted with a 2 px `--primary` border.
- **Stones:** "MY STONES" header, "David picked five smooth stones. These are yours."; the reset card; Goliath and Next shot play cards (IF / I SAY / I DO).
- **Journal:** list, newest first, grouped by week; each item shows the prompt, the choice and the text. Header note: "Private. Only on this phone."
- **Settings (parent, PIN):** dates (start, grading), training days (3 toggles), game day, Preview any day, Export/Import backup, Reset app (double confirm).
- **Season (Phase 2 placeholder):** "SEASON MODE" header, today's day type (Training / Game / Rest), "Coming soon" card, link to replay Phase 1 days.
