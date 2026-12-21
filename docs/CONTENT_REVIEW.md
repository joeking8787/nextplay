# Content review (parents, before the start date)

Claude Code builds the app; the parents own the content. Complete this checklist before Day 1. Edit `content/phase1.json` directly or ask Claude Code to make the changes in a PR.

## 1. Preview every clip (14)

Each clip was found by its YouTube title only and has `"reviewed": false`, so the app will not embed it yet. For each one:

- [ ] Watch the whole video. Check language, music, ads in the content, and that it matches the day's story text.
- [ ] Pick the best 1–3 minutes and set `startSeconds` / `endSeconds` (long talks are flagged with a `reviewNote`).
- [ ] Rewrite `story` if the video says something different from the seeded text.
- [ ] Set `"reviewed": true`. If a clip doesn't work, replace `youtubeId` and `sourceTitle` with another clip you've watched.

| Day | Speaker | YouTube title | Watch link |
| --- | --- | --- | --- |
| 1 | Jeremy Lin | [HD] Jeremy Lin - Identity | https://www.youtube.com/watch?v=2WDK6NCsxzo |
| 3 | Stephen Curry | Stephen Curry Shares When He First Accepted Jesus Christ | https://www.youtube.com/watch?v=b53MPiPj73I |
| 5 | Patty Mills | Aussie Basketball Star Patty Mills as a Teen | https://www.youtube.com/watch?v=XjCD0R7Fv-c |
| 7 | Stephen Curry | Testimony: Stories of Active Faith: Stephen Curry | https://www.youtube.com/watch?v=Vj40dzeVHdk |
| 9 | Muggsy Bogues | How Muggsy Bogues Dominated the NBA at 5'3" | https://www.youtube.com/watch?v=d9e0qGoJAfQ |
| 11 | Isaiah Thomas | Isaiah Thomas Knows What it's like being the last pick in the NBA Draft | https://www.youtube.com/watch?v=Ay8KK-d-u38 |
| 13 | Muggsy Bogues | Muggsy Bogues - NBA on NBC Feature Story (1993) | https://www.youtube.com/watch?v=PDmMHqSG6Ts |
| 15 | Jeremy Lin | Jeremy Lin Talks About His NBA Return, Life Journey & Faith! | https://www.youtube.com/watch?v=RG1aWnB1yVo |
| 17 | Patty Mills | Teenage Patty Mills on Trans World Sport | https://www.youtube.com/watch?v=cvq49YUjP5M |
| 19 | Stephen Curry | Why Curry Smiled After Missing Two Free Throws | https://www.youtube.com/watch?v=zaJ2j8KIqwM |
| 21 | Muggsy Bogues | How Muggsy Bogues Survived Baltimore, Beat the Odds, and Made the NBA | https://www.youtube.com/watch?v=BZ0w_2_NS0U |
| 23 | Stephen Curry | The Verse on Steph Curry's Shoes Changed His Entire Career | https://www.youtube.com/watch?v=QIZ_HhMMKns |
| 25 | Jeremy Lin | 林書豪 Jeremy Lin Testimony at Brooklyn Tabernacle | https://www.youtube.com/watch?v=C32rNVvQe3M |
| 27 | Stephen Curry & Sydney McLaughlin | Testimony Stephen Curry & Sydney Mclaughlin Faith in Jesus Christ | https://www.youtube.com/watch?v=fzdr7geblis |

Some videos may be removed or have embedding turned off by their owners. If a clip won't play in the app, swap it.

## 2. Add verse text (28 references)

All `verse.text` (scripture days) and `truth.verseText` (inspiration days) are empty. Until filled, the app shows "Open your Bible to <reference>".

- [ ] Choose a translation. The **World English Bible (WEB)** is public domain and safe to publish in a public repo. If you prefer NIV, ESV or NLT, they allow limited quotation with a copyright notice; add the publisher's required notice to the app's About screen.
- [ ] Paste the text for each reference and set `translation`.

## 3. Read the copy

- [ ] Read every title, story, question, truth line and quick tap aloud. Change anything that doesn't sound like your family.
- [ ] Confirm no day suggests faith guarantees winning.

## 4. Settings to confirm

- [ ] Phase 1 start date (default Sunday 31 January 2027)
- [ ] The three training days and the game day
- [ ] Grading start (default Sunday 28 February 2027)
