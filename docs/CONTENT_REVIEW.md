# Content review (parents, before the start date)

Claude Code builds the app; the parents own the content. Complete this checklist before Day 1 (the day he first opens the app). Edit `content/*.json` directly or ask Claude Code to make the changes in a PR, then run `npm run content:check`.

## 1. Clips (11, picked by the parents on 22 Dec 2026)

The parents watched and picked ten of these, so they are `"reviewed": true` and will embed. Day 3 was chosen by Claude (no pick was made for that slot) and the parents have now reviewed it too (`"reviewed": true`).

- [x] **Day 3:** watch the Isaiah Thomas Short. It's cut from a podcast, so check the language. If it's fine, set `"reviewed": true`; if not, swap it or set `clip` to `null`.
- [ ] Read each clip day's `story` and question against the clip you watched. Claude wrote them from each video's title and description, without watching. Fix any line that doesn't match, especially Days 5, 7 and 27.
- [ ] Day 7's speaker isn't named on the video page. Put the name in `speaker` if you know it.
- [ ] Optional: set `startSeconds` / `endSeconds` if you want only part of a clip.

| Day | Theme | Speaker | YouTube title | Watch link | Reviewed |
| --- | --- | --- | --- | --- | --- |
| 1 | Loved, no matter what | Joe Mazzulla | Joe Mazzulla says when somebody you care about is going through it, tell them you love them | https://www.youtube.com/shorts/JrCyOLiyp1g | Yes |
| 3 | Last pick, not last chapter | Isaiah Thomas | Isaiah Thomas on Being The LAST Overall Draft Pick | https://www.youtube.com/shorts/5OU4FxSoQac | **No, watch first** |
| 5 | Thanks in everything | Joe Mazzulla | Joe Mazzulla stuns the press with incredible response | https://www.youtube.com/shorts/naN_93iR3tU | Yes |
| 7 | Faith that holds | Not named | Unpacking the Truth Behind Performance Anxiety in Sports | https://www.youtube.com/shorts/m7F-c_N9e3M | Yes |
| 9 | No make without misses | Michael Jordan | Michael Jordan "Failure" Commercial HD 1080p | https://www.youtube.com/watch?v=JA7G7AV-LT8 | Yes |
| 11 | Be bold, love others | Jeremy Lin | NBA Player Jeremy Lin's Example of Godly Communication | https://www.youtube.com/shorts/hjZi-u4YnkI | Yes |
| 15 | Smile at the miss | Stephen Curry | Why Curry Smiled After Missing Two Free Throws | https://www.youtube.com/shorts/zaJ2j8KIqwM | Yes |
| 17 | Struggle and stand | Jeremy Lin | The Bad Game That Almost Ended Jeremy Lin's Career | https://www.youtube.com/shorts/yUACsScIhXQ | Yes |
| 21 | Bounce back | Novak Djokovic | Biggest Lesson About Mental Strength. | https://www.youtube.com/shorts/c--Tvq_Wp6Y | Yes |
| 23 | Written on his shoes | Stephen Curry | Steph Curry on His Favorite Bible Verse \| Philippians 4:13 | https://www.youtube.com/shorts/MquqNpJfxrM | Yes |
| 27 | Imperfect is powerful | Chris Pratt | Amazing Inspirational Speech By Chris Pratt | https://www.youtube.com/shorts/kHfhuMa73tQ | Yes |

Days 13, 19 and 25 have no clip. They are Bible devotions (see section 4).

Some videos may be removed or have embedding turned off by their owners. If a clip won't play in the app, swap it.

## 2. Bible verses: done, BSB, check the wording

Every verse is filled in from the **Berean Standard Bible (BSB)**, which is public domain, so it is safe in the public repo. The full list, with where each verse is used and what changed, is in `docs/VERSE_CHECK.md`.

- [ ] Read each Hear God Speak verse aloud with its "In plain words" line. If a plain-words line doesn't fit, change **our line**, never the verse text.
- [ ] Read each truth card's excerpt with the line above it. To show more or less of the verse, change `verseExcerpt` to another exact piece of the BSB text (`content:check` will catch a typo).
- [ ] **Day 18 (Psalm 51:10–12)**: the psalm's heading names David's sin with Bathsheba. The app shows only verses 10–12 and the plain words say "the worst thing he ever did". Decide whether you're happy to talk about it if he asks.
- [ ] **Day 26** now uses 1 Samuel 17:47 only, so verse 46 ("cut off your head…") is no longer in the app.
- [ ] **Say it lines** in quotes are exact BSB words (checked by `content:check`); the others are our words.
- [ ] **Rough day card** now uses John 21:15–17 (Jesus restoring Peter) instead of 15–19, because verses 18–19 are about Peter's death.
- [ ] Check the 12 Season rest-day verses and 8 game-day cards in `content/phase2.json` and the 6 rough-day cards in `content/moments.json`. They are new in this pack.
- [ ] Don't swap in NIV, ESV, NLT or The Message text: they are copyrighted and need publisher permission in a public repo.

## 3. Five Stones (`content/stones.json`)

- [ ] Read all 12 stones: name, line, verse, David moment and the four "Instead of / God's way" examples. Change any example that doesn't fit your son's world (school, home, his team), keeping each one concrete and doable.
- [ ] Check you're happy with the 12 choices. You can add or swap a stone, but keep exactly 12 or update the schema, and give every stone one anchor of each kind.
- [ ] Read the stones intro and the stone-moment copy for Days 1, 7, 14, 21, 24 and 28.
- [ ] Confirm the wording never suggests stones earn God's love or win games.

## 4. Read the copy

- [ ] Read every title, story, question, truth line, quick tap, Say it, Do it, Huddle question and play card aloud. Every Do it should be something he can do today. Change anything that doesn't sound like your family.
- [ ] Confirm no line suggests faith guarantees winning, and no screen says "missed" or "streak".
- [ ] Read the three Bible devotions aloud: Day 13 Faith over fear (Psalm 56:3-4, Isaiah 41:10), Day 19 Heart and hands (Psalm 78:70-72, Galatians 6:9) and Day 25 For the joy set before Him (Hebrews 12:1-2, Philippians 2:3-4). Each has a short reading, a prompt and a prayer. Change our words freely; keep any quoted Scripture exact.
- [ ] Check the car-ride card (`content/moments.json` → `carRide`) is how you want to talk after games.

## 5. Settings to confirm

- [ ] Phase 1 start date (default: the day he first opens the app)
- [ ] Pre-season start (default Monday 1 February 2027): Lock in and Reflect start showing on training days
- [ ] The three training days (placeholder Tue, Thu, Sat) and the game day (Sunday)
- [ ] Usual tip-off (default 6:00 pm; game Reflect opens 2 hours later)
- [ ] Grading start (default Sunday 28 February 2027): Season mode starts
