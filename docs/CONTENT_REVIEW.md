# Content review (parents, before the start date)

Claude Code builds the app; the parents own the content. Complete this checklist before Day 1 (default Sunday 31 January 2027). Edit `content/*.json` directly or ask Claude Code to make the changes in a PR, then run `npm run content:check`.

## 1. Preview every clip (14)

Days 3, 7 and 25 are new Shorts found by title only. They have `"reviewed": false`, so the app will not embed them yet. The other 11 are marked reviewed. For each unreviewed clip:

- [ ] Watch the whole video. Check language, music, ads in the content, and that it matches the day's story text.
- [ ] Pick the best 1–3 minutes and set `startSeconds` / `endSeconds` (long talks are flagged with a `reviewNote`).
- [ ] Rewrite `story` if the video says something different from the seeded text.
- [ ] Set `"reviewed": true`. If a clip doesn't work, replace `youtubeId` and `sourceTitle` with another clip you've watched.

| Day | Speaker | YouTube title | Watch link |
| --- | --- | --- | --- |
| 1 | Jeremy Lin | [HD] Jeremy Lin - Identity | https://www.youtube.com/watch?v=2WDK6NCsxzo |
| 3 | Stephen Curry | Stephen Curry on Faith 🙏 \| “I Can Do All Things” | https://www.youtube.com/shorts/DoLDQ3WMMBY |
| 5 | Patty Mills | Aussie Basketball Star Patty Mills as a Teen | https://www.youtube.com/watch?v=XjCD0R7Fv-c |
| 7 | Stephen Curry | Even Steph Curry Has Bad Days | https://www.youtube.com/shorts/ezEKYDzbwz4 |
| 9 | Muggsy Bogues | How Muggsy Bogues Dominated the NBA at 5'3" | https://www.youtube.com/watch?v=d9e0qGoJAfQ |
| 11 | Isaiah Thomas | Isaiah Thomas Knows What it's like being the last pick in the NBA Draft | https://www.youtube.com/watch?v=Ay8KK-d-u38 |
| 13 | Muggsy Bogues | Muggsy Bogues - NBA on NBC Feature Story (1993) | https://www.youtube.com/watch?v=PDmMHqSG6Ts |
| 15 | Jeremy Lin | Jeremy Lin Talks About His NBA Return, Life Journey & Faith! | https://www.youtube.com/watch?v=RG1aWnB1yVo |
| 17 | Patty Mills | Teenage Patty Mills on Trans World Sport | https://www.youtube.com/watch?v=cvq49YUjP5M |
| 19 | Stephen Curry | Why Curry Smiled After Missing Two Free Throws | https://www.youtube.com/watch?v=zaJ2j8KIqwM |
| 21 | Muggsy Bogues | How Muggsy Bogues Survived Baltimore, Beat the Odds, and Made the NBA | https://www.youtube.com/watch?v=BZ0w_2_NS0U |
| 23 | Stephen Curry | Stephen Curry Speaks About His Faith in Christ! ✝️ | https://www.youtube.com/shorts/tCc1_tDcRNc |
| 25 | Steve Novak | Steve Novak Reveals How Close Jeremy Lin Came to Being Cut Before Linsanity | https://www.youtube.com/shorts/Jm_OBMUnd0k |
| 27 | Stephen Curry & Sydney McLaughlin | Testimony Stephen Curry & Sydney Mclaughlin Faith in Jesus Christ | https://www.youtube.com/watch?v=fzdr7geblis |

Some videos may be removed or have embedding turned off by their owners. If a clip won't play in the app, swap it.

## 2. Bible verses: done, BSB, check the wording

Every verse is filled in from the **Berean Standard Bible (BSB)**, which is public domain, so it is safe in the public repo. The full list, with where each verse is used and what changed, is in `docs/VERSE_CHECK.md`.

- [ ] Read each Hear God Speak verse aloud with its "In plain words" line. If a plain-words line doesn't fit, change **our line**, never the verse text.
- [ ] Read each truth card's excerpt with the line above it. To show more or less of the verse, change `verseExcerpt` to another exact piece of the BSB text (`content:check` will catch a typo).
- [ ] **Day 22 (1 Samuel 17:45–47)** includes verse 46 ("cut off your head… the carcasses of the Philistines…"). Keep it, or narrow the day to 1 Samuel 17:47 and ask Claude Code to refill the text from the BSB.
- [ ] **Rough day card** now uses John 21:15–17 (Jesus restoring Peter) instead of 15–19, because verses 18–19 are about Peter's death.
- [ ] Check the 12 Season rest-day verses and 8 game-day cards in `content/phase2.json` and the 6 rough-day cards in `content/moments.json`. They are new in this pack.
- [ ] Don't swap in NIV, ESV, NLT or The Message text: they are copyrighted and need publisher permission in a public repo.

## 3. Read the copy

- [ ] Read every title, story, question, truth line, quick tap, Huddle question and play card aloud. Change anything that doesn't sound like your family.
- [ ] Confirm no line suggests faith guarantees winning, and no screen says "missed" or "streak".
- [ ] Check the car-ride card (`content/moments.json` → `carRide`) is how you want to talk after games.

## 4. Settings to confirm

- [ ] Phase 1 start date (default Sunday 31 January 2027)
- [ ] Pre-season start (default Monday 1 February 2027): Lock in and Reflect start showing on training days
- [ ] The three training days (placeholder Tue, Thu, Sat) and the game day (Sunday)
- [ ] Usual tip-off (default 6:00 pm; game Reflect opens 2 hours later)
- [ ] Grading start (default Sunday 28 February 2027): Season mode starts
