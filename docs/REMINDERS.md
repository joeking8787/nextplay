# Push reminders

A phone web app can't schedule its own notifications, so a small sender (`sender/`, a Cloudflare Worker) sends them. The app stays on GitHub Pages. The parents approved this exception to "no server" on 24 December 2026.

## What it sends

Timing is in `src/lib/reminders.ts` and `content/config.json` → `reminders`; the words are in `content/moments.json` → `reminders`.

| Reminder | When |
| --- | --- |
| Lock in | 60 minutes before each practice (from `preseasonStart`) and game (from `gradingStart`) |
| Practice with no time set | Once, at his morning time, or 7:30 am |
| Reflect | 2 hours after a practice starts, or when game Reflect unlocks |
| Morning, about his stones | Only if he picked a morning time; not on a day with an untimed practice |
| Sunday Huddle | At `huddleFrom`, or half an hour after a game that gets in the way |

Never during a practice or game, never from 9:30 pm to 6 am, never two at once, never about the book, and never that something wasn't done. A phone that is off gets a reminder up to 45 minutes late, then not at all. A tip-off he types into Lock in stays on the phone: the sender uses the times in Settings.

## What it knows

The phone's push address, its time zone, the season dates, the week's practices and games, the usual tip-off, the Huddle time and his morning time. Never his name, stones, journal, moods, routines or what he has read. Off by default. Turning reminders off, or Reset app, deletes the phone from the sender. A phone that stops accepting them is deleted at the next try.

It accepts requests from the app's own address only, and only ever contacts Apple's, Google's, Mozilla's and Microsoft's push services. It makes its own signing key and keeps it. There are no keys in this repo.

## Set it up (once, by a parent)

1. Make a free account at Cloudflare.
2. In the dashboard open **Workers & Pages → Create → Import a repository**, connect GitHub and pick this repository.
3. Keep the name `nextplay-sender` and the deploy command `npx wrangler deploy`. Deploy.
4. Copy the address it shows, like `https://nextplay-sender.your-name.workers.dev`. Opening it with `/key` on the end should show a short line starting `{"key":`.
5. Put the address, with no slash at the end, in `content/config.json` → `reminders.senderUrl`. Until then the app shows nothing about reminders and contacts nobody.
6. On his iPhone (iOS 16.4 or later), open Next Play from the Home Screen icon, tap **Want reminders?** on Today, then **Turn on reminders**. A test notification arrives straight away.

Every later push to `main` updates the sender too. If the app moves to another address, change `APP_URL` in `wrangler.jsonc`.
