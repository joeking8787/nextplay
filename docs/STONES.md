# Five Stones and Today's play

Added 22 December 2026. This doc is the detailed spec for two enhancements: the **Five Stones** and the **Today's play** ending on every Inspire day. `SPEC.md` summarises both and wins if anything disagrees. Content lives in `content/stones.json` and `content/phase1.json`.

## 1. What the Five Stones are

Before David faced Goliath, he "selected five smooth stones from the brook" (1 Samuel 17:40). In NEXT PLAY, his **stones** are five values he chooses: Christian virtues written in plain words for a 13-year-old. Each stone **anchors his choices**, so these four things don't decide for him:

| Anchor kind (`anchors[].kind`) | Label in the app | Example (Brave) |
| --- | --- | --- |
| `feelings` | When I feel it | When I'm nervous before a game: instead of hiding from the ball, I call for it once anyway |
| `circumstances` | When things go wrong | When we're down by 20: instead of going through the motions, I take the next open shot |
| `failing` | When I mess up | When I've missed my last three: instead of passing every time, I shoot the next open look |
| `others` | When other people | When someone bigger keeps pushing me around: instead of backing off, I get there first and box out |

Each line is shown as **Instead of** (the reaction feelings or other people push for) and **God's way** (the choice the stone anchors). The app calls this "Choose God's way".

### Theology guardrails

- **Chosen comes first.** Stones don't make him chosen or worthy; he already is. Every stone screen repeats this in its own words ("They don't make you chosen. You already are.").
- **Stones anchor; they never score.** No "did you live your stones" tracking, no counts, no ticks, no percentages, no streaks. This follows product rules 1, 3 and 5 in `CLAUDE.md`.
- **Never link stones to results.** Living a stone is not a way to win games.
- **Draft, not final.** He can change his stones at any time "as you learn more about what God wants for you". Changing a stone is never framed as failing.

### The catalogue (12 preselected stones)

All in `content/stones.json` → `stones[]`. Each has `id`, `name`, `line` (one sentence, phrased as a choice), `truth` (our words plus a BSB verse card), `david` (a moment from David's ups and downs, pointer reference only) and four `anchors`.

| Stone | Line | Verse (BSB) | David moment (pointer) |
| --- | --- | --- | --- |
| BRAVE | I step toward hard things, even when I feel scared. | Joshua 1:9 | Ran toward Goliath (1 Samuel 17:48) |
| THANKFUL | I notice what God has given me and say thanks. | Psalm 103:2 | Wrote songs of thanks (Psalm 103:1-2) |
| JOYFUL | I play with joy, because my worth isn't on the line. | Nehemiah 8:10 | Danced before the LORD (2 Samuel 6:14) |
| NEVER QUIT | I keep going when it gets hard, and I get back up when I fall. | Galatians 6:9 | Found strength in God at Ziklag (1 Samuel 30:6) |
| HUMBLE | I don't need to show off. I'm already chosen, so I give credit away. | Philippians 2:3 | "Who am I, O Lord GOD?" (2 Samuel 7:18) |
| TEAM FIRST | I build my teammates up and play for the team, not just for me. | 1 Thessalonians 5:11 | Shared the win with those who stayed behind (1 Samuel 30:24) |
| SELF-CONTROL | I choose my response. My feelings don't get to choose it for me. | Proverbs 16:32 | Held back from hurting Saul in the cave (1 Samuel 24:6-7) |
| HONEST | I tell the truth and own my mistakes. | Proverbs 10:9 | "I have sinned against the LORD" (2 Samuel 12:13) |
| FORGIVING | I let go of grudges, because God forgave me. | Colossians 3:13 | Kindness to Saul's grandson (2 Samuel 9:7) |
| WORK FOR GOD | I give my best, even when no one is watching. | Colossians 3:23 | Fought the lion and the bear alone (1 Samuel 17:34-35) |
| TRUST GOD | I do my part and give God the result. | Psalm 56:3 | Trusted God with Goliath (1 Samuel 17:37) |
| RESPECT | I treat everyone as made by God: coaches, refs, opponents and family. | 1 Peter 2:17 | Honoured Saul even while chased (1 Samuel 24:6) |

David's story is told honestly, with his lows as well as his highs (Ziklag, the cave, Psalm 51 and 2 Samuel 12), because the point is that God holds him through both.

### His own stones

On the My Stones editor he can add **My own stone**: a name (max 24 characters) and a God's way line (max 120). Hints from `stones.custom`: name it as a choice ("Encourage", "Work hard"), not as praise ("I'm the best"). Custom stones have no verse and are labelled "My own stone". They count toward the five. Their text stays on the device like the journal.

## 2. When stones appear (the four-week arc)

Each Phase 1 week has a stones goal (`phase1.weeks[].stonesGoal`) shown under the week title on Days and on the Done screen.

| Week | Theme | David | Stones goal | Stone moment |
| --- | --- | --- | --- | --- |
| 1 | CHOSEN | 1 Samuel 16 | **Discover** | Day 1 intro; Day 7 pick draft stones |
| 2 | GIANTS | 1 Samuel 17:1-33 | **Test** | Day 14 stone check |
| 3 | GET BACK UP | Psalm 37, Psalm 51, Ziklag | **Hold** | Day 21 stone check |
| 4 | STONES AND THE BATTLE | 1 Samuel 17:34-48, 2 Samuel 6 | **Carry** | Day 24 set your five; Day 28 carry them |

### Stone spotlight (every day except 1, 24 and 28)

Each day has `stoneId`. The day page shows a **stone spotlight** chip under the truth card (inspiration) or the prompt (scripture): `TODAY'S STONE · BRAVE` and one God's way line from that stone (pick the anchor whose `kind` best fits the day, defaulting to `failing`). Tap → stone detail. Before Day 7 he can **star** the stone (saved to `settings.starredStones`). From Day 7, if it's one of his stones, it shows the badge "One of your stones".

Spotlights: Honest (2, 27), Humble (3, 23), Work for God (4, 19), Thankful (5, 22), Respect (6), Trust God (7, 10, 20), Brave (8, 13, 26), Never quit (9, 16, 17), Forgiving (11, 18), Self-control (12, 21), Joyful (14, 15), Team first (25). All 12 appear; the six he sees in Week 1 before picking are Honest, Humble, Work for God, Thankful, Respect and Trust God, plus the full catalogue on Day 1.

### Stone moments (`stoneMoment`)

A stone moment is one extra step **after the day page and before the reset rep** (route `#/day/:n/stones`). It can be skipped like any step; skipping is never mentioned again.

| `stoneMoment` | Day | What happens | Copy |
| --- | --- | --- | --- |
| `intro` | 1 | Stones intro: the idea, the anchor card (Hebrews 6:19), all 12 stones as tiles to browse and star | `stones.intro` |
| `pick` | 7 | My Stones editor in "pick" mode: choose up to 5 (at least 1), starred first, "+ My own stone". Saved stones are marked **Draft** | `stones.moments.pick` |
| `check` | 14, 21 | Stone check: his stones, one question, **Keep my stones** or **Change a stone** (opens the editor) | `stones.moments.check14` / `check21` |
| `season` | 24 | All five on the screen; keep or swap; tap the one he'll need most (saved as `focus`) | `stones.moments.season` |
| `carry` | 28 | "Carry your stones": his five, no edit required; the Draft label drops. He can still change them any time | `stones.moments.carry` |

If he reaches Day 14, 21, 24 or 28 with no stones (he skipped Day 7), the moment opens the editor in pick mode instead.

### Other times he can change them

- **Any time:** Journal → **My Stones** → Edit, or Stones tab → My 5 Stones → Change.
- **Season mode:** on the first rest day of each month, Today shows an optional "Stone check: still the right five?" card (`stones.moments.seasonCheck`).
- **Lock in (optional step `takeStone`):** once he has stones, Lock in shows "Which stone are you taking today?" with his five as chips. Choosing one shows its God's way line. Never required, never logged as success or failure.

Every change writes a private journal entry of type `stones` ("Draft stones: Brave, Thankful, …" or "Changed Joyful to Respect"), so he can see his stones grow over time.

## 3. Today's play (the end of every Inspire day)

Every day in `phase1.json` has `sayIt` and `doIt`. The day page ends with a **Today's play** card above the buttons, built on the daily habit **Catch · Swap · Thank · Next** (`phase1.habit`):

1. **Say it** (Catch + Swap): "Catch the lie. Then say it out loud:" then the day's `sayIt.text`. If `sayIt.verseRef` is set, the text is Scripture: show it in curly quotes with `{verseRef} · BSB`. It must be an exact substring of that reference's BSB text (checked by `content:check`). Otherwise it's our words and shows with no quotes.
2. **Thank:** one optional short field, "I'm thankful for…" (max 60 characters). Saved as a journal entry of type `thanks` only if he types something.
3. **Do it:** the day's `doIt`, one concrete action for today, off the screen.

Then **Next play** → (stone moment if any) → Reset rep (the Next beat) → Done. The Done screen repeats "Today's play" with the Do it line so he leaves with it.

**Yesterday's play (from Day 2):** Today shows a small card under the Chosen card the first time he opens the app each day: "Yesterday's play: did you do it?" with the previous day's `doIt` and **Did it** · **Not yet**. Did it → a private journal entry of type `play`; Not yet → "That's OK. Today's a new one." and nothing is saved. It disappears for the day either way. It never counts toward any total and is never shown as missed. Show it only if he opened the previous day's page.

## 4. Why it's built this way (grounding)

Every element rests on Scripture (BSB) or on published research. The parents asked for nothing without one or the other. Sources were read on 22 December 2026; the full evidence table is in the "Next Play 28-day program review" doc.

| Element | Scripture | Research | Strength |
| --- | --- | --- | --- |
| Five chosen values that steer choices | 1 Samuel 17:40; Matthew 7:24-25; Hebrews 6:19 | Values work is a core process in Acceptance and Commitment Therapy; ACT showed a moderate effect for ages roughly 15-25 across 65 trials, though values were not tested on their own and certainty was rated very low (Keulen and colleagues, 2025, *Clinical Child and Family Psychology Review*). Seventh graders who wrote about their own important values had better grades over two years in one group of students (Cohen and colleagues, 2009, *Science*, news release) | Weak to moderate |
| "When ___, instead of ___, God's way is ___" | Each stone's own verse | If-then plans had a medium-to-large effect on reaching goals (d = 0.65, 94 studies; Gollwitzer and Sheeran, 2006), mostly adults | Moderate |
| Stones phrased as choices, never praise | | Repeating "I'm a lovable person" made people with low self-esteem feel worse (Wood, Perunovic and Lee, 2009), adults | A caution |
| Say it out loud | Each day's verse | Trained self-talk improved sport performance, moderate effect, 32 studies (Hatzigeorgiadis and colleagues, 2011) | Moderate |
| Thank | 1 Thessalonians 5:18; Psalm 103:2 | Counting blessings helped 221 middle-schoolers (Froh and colleagues, 2008); small effect overall in a 2023 meta-analysis | Weak |
| No scores, drafts can change | Romans 8:1; Psalm 18:19 | Self-compassion goes with lower distress in adolescents (Marsh and colleagues, 2018, correlational) | Moderate link |

## 5. Data

- Content: `content/stones.json` (schema in `docs/DATA_SCHEMA.md`); `phase1.json` days gain `stoneId`, `stoneMoment`, `sayIt`, `doIt`.
- Device: Dexie version 2 adds the `myStones` table; journal types `stones`, `thanks` and `play`; settings `starredStones`. Backups include `myStones` (backup `schema: 2`).

## 6. Screens

Four new screens (22-25) and changes to seven existing ones are specified in `docs/DESIGN.md`. They are not in the 21-screen mockup; follow the written spec and the existing visual language.
