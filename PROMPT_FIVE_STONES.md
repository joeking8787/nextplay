# Paste this into Claude Code (enhancements, 22 Dec 2026, final content)

The parents have updated the NEXT PLAY handover pack. Copy these files from the pack into the repo, replacing the old versions: `CLAUDE.md`, `SPEC.md`, `README.md`, `PROMPT_FOR_CLAUDE_CODE.md`, `docs/` (all files, including the new `docs/STONES.md`), `design/README.md` and `content/` (all files, including the new `content/stones.json`). The new `content/phase1.json` replaces any version in the repo, including unmerged changes to the 28 days.

What changed (details in `docs/STONES.md` and the change log at the top of `SPEC.md`):
- **Five Stones:** 12 preselected Christian values in plain words, each with a BSB verse, a David moment and four "Instead of / God's way" examples. Day 1 introduces them, Day 7 he picks up to five draft stones (or writes his own), Days 14 and 21 are stone checks, Day 24 sets his five, Day 28 carries them. He can change them any time in Journal → My Stones. New screens 22-25, routes `#/day/:n/stones`, `#/stones/stone/:id`, `#/journal/stones`, Dexie version 2 with a `myStones` table.
- **Rewritten 28 days:** new weekly themes (CHOSEN, GIANTS, GET BACK UP, STONES AND THE BATTLE), a stone spotlight on each day, and a **Today's play** card (Say it · Thank · Do it) at the end of every day page, plus a once-a-day Yesterday's play card on Today.
- **Final content round:** the parents picked short clips for 11 days (10 already `reviewed: true`; Day 3 stays false until they watch it), added new day themes, and turned Days 13, 19 and 25 into **Bible devotions**: `scripture` days with new optional fields `devotion`, `reading` (2-4 paragraphs) and `prayer`, shown as a "Read it slowly" section and a "Pray" card (DESIGN screen 7, rows 9a and 9b). The day type now comes from `phase1.json`: remove any odd/even day-type rule from the schema, `content:check` and tests. Seven new BSB references are in `docs/VERSE_CHECK.md`.
- **Renames:** "Stones gathered" is now **Days done** (`markDayDone`), and the Done screen says "TODAY'S REP DONE".

Rules to keep (`CLAUDE.md` rules 20 and 21 are new): stones anchor his choices and are never counted, ticked, scored or streaked; Today's play has no checkbox and "Not yet" saves nothing; Scripture is BSB only, rendered exactly from `content/*.json`; a `sayIt` with a `verseRef` must be an exact substring of that verse.

Do the work as milestone **M7** in `docs/MILESTONES.md` (M7-1 to M7-5), as one PR for the whole milestone (see `CLAUDE.md`). If M2 or M3 aren't merged yet, fold M7-1 and M7-2 into them instead. Start with M7-1 (content, schemas, new `content:check` rules and the rename), and make sure `npm run lint && npm run typecheck && npm run content:check && npm test -- --run && npm run build` pass before you open the PR. In the PR description say what changed, how to test it on an iPhone, and which "done when" items you checked.

If you already started M7 from the earlier pack, apply the final content round on top: replace `content/phase1.json`, add the devotion fields to the schema and the Hear God Speak template, and drop the odd/even rule.

If anything in the docs conflicts or is unclear, stop and ask in the PR rather than guessing. `SPEC.md` wins over the other docs.
