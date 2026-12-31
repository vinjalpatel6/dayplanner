# ✅ DayPlanner

A gentle, free and open-source planner, made to be given as a gift.

Send it to a partner, a friend, a parent, your boss or your whole team. Each person gets their own private planner for their day, their work and themselves. There's no account, no subscription and no app store: they open a link and start. Everything they write stays on their own device.

**Live:** https://vinjalpatel6.github.io/dayplanner/
**Make a gift link:** https://vinjalpatel6.github.io/dayplanner/gift.html#make

## Give it as a gift

`gift.html` turns DayPlanner into a present: an envelope opens, your note writes itself out, then a gift box opens into the planner.

1. Open the **gift link maker** (link above).
2. Choose who it's for:
   - **💗 Someone I love**: a warm, romantic style that opens the **Personal** edition. Good for a partner, friend or family member.
   - **💼 A colleague or team**: a clean, professional blue style that opens the **Work** edition. Good for a boss, co-workers or a whole department.
3. Write a short note, press **Make the link**, and send it by text, chat or email.

The colleague style also includes two short notes inside the gift: **Why not just use Google Calendar?** and **Make the most of it in 5 minutes**. A matching ready-to-paste email is in [`email-for-colleagues.md`](email-for-colleagues.md).

One link works for any number of people: everyone who opens it gets their own separate, private planner. The note lives only in the part of the link after `#`, which browsers never send to a server, so it isn't stored on GitHub or anywhere else.

## What's inside

| Page | What it does |
|---|---|
| **Today** | A greeting, quick capture, today's schedule (including Google Calendar meetings with **Join** buttons), task lists, habits, a daily counter, mood, a checklist and more. The cards shown depend on the edition and can be switched on or off. |
| **Quick capture** | Type it the way you'd say it and it files itself: `dentist fri 3pm` → calendar, `work: send deck by tomorrow` → work task, `lunch $14` → money, `coffee +1` → counter, `read 15 pages` → books, `slept 7 hours` → sleep, `did read` → habit |
| **Calendar** | Month view, colour-coded by area, with each day's events, due tasks and synced Google meetings |
| **Tasks** | Separate lists per area, priorities (★), due dates, notes, and overdue / today / coming up / someday |
| **Habits / Routines** | A 14-day check grid with forgiving streaks: every 7 check-ins earn a free missed day (up to 3 saved) |
| **Journal / Work log** | Mood, a few lines, gratitude and sleep per day, plus a history of past entries |
| **Money** | Monthly budget, what's left (in total and per day), and spending by category, sorted automatically |
| **Books** | What you're reading with progress bars, page logging, and a shelf of finished books |
| **Dreams / Goals** | A vision board with photos and a "next step" for each goal that can go straight onto the to-do list |
| **Focus** | A Pomodoro timer (25/5, 50/10, 15/3) linked to tasks, with a weekly chart |
| **Weekly reset / review** | Week stats, what went well, what can wait, and three priorities for next week (optionally added as tasks) |
| **Guide** | A built-in walkthrough of every feature, written for the edition and pages that planner shows |
| **Settings** | Name, Google Calendar, reminders, backups, passcode, **Make it yours** (edition, counter, pages, cards, area names, checklist) and **Look & feel** |
| **Look & feel** | 8 colour themes (2 dark) or your own accent colour. Living backgrounds: a sky that follows the time of day, Aurora, Petals, Cozy rain, Plain, or your own photo. Frosted-glass panels with transparency and blur sliders. The menu on the left, on the right, as a top bar or as a dock, optionally icons only. Three type styles, two spacing options and adjustable motion. |
| **Little delights** | Page transitions, a flower that blooms as the day gets done, confetti for milestones, counters that fill and ripple, a sliding menu highlight |

Keyboard: press `/` or `n` anywhere to jump to quick capture.

## Editions: Personal and Work

| | Personal | Work |
|---|---|---|
| Pages | Today, Calendar, Tasks, Habits, Journal, Money, Books, Dreams, Focus, Sunday reset | Today, Calendar, Tasks, Focus, Routines, Goals, Weekly review, Work log |
| Daily counter | 💧 Water, aim for 8 | ☕ Coffee, stay under 3 |
| Extras | Self-care checklist, reading, budget | **Copy my standup** (a ready-to-paste daily update), Friday weekly review, breaks checklist |
| Colours | Blossom | Ocean |

The gift link chooses the edition. Anyone can switch edition, or reshape their own planner, in **Settings → Make it yours**: swap water for coffee, tea or walks, hide or rename pages, and pick which cards appear on Today.

## Google Calendar and Meet (read-only)

Google Calendar sync is **switched on** for this site. In **Settings → Google Calendar → Connect**, each person signs in once with their work Google account. Their meetings then appear on Today and in the Calendar automatically, each with a **Join** button for Google Meet (and for Zoom, Teams or Webex links). Meetings are also included in reminders and in *Copy my standup*.

- **Read-only:** DayPlanner can see events but can **never create, change or delete** anything in anyone's calendar.
- **Company only:** sign-in is limited to accounts in the organisation that owns the Google Cloud project.
- It refreshes on its own while DayPlanner is open. Because there's no DayPlanner server, Google asks for a quick sign-in again after an hour away; one tap on **↻ Update from Google** handles it.
- **Disconnect** (in Settings) removes all synced events from the device and asks Google to cancel the access.

**How it stays private**
- No Google code runs inside DayPlanner. Sign-in happens on Google's own page, and `oauth.html` hands the short-lived token back only after checking a one-time random code, so another site can't slip in a fake sign-in.
- The token is kept in memory and in that browser tab's session storage only, never in saved data or backups.
- Events go from Google straight to the device; only the title, time, location and meeting/calendar links are kept. Every link is checked against a list of known meeting services before it's shown.

**If you run your own copy:** create a Google Cloud project with the Calendar API enabled, an **Internal** OAuth consent screen with the `calendar.events.readonly` scope, and a **Web application** client whose JavaScript origin is your site (for example `https://yourname.github.io`) and whose redirect URI is your `oauth.html` page. Paste the Client ID (public, not a secret) into `planner.config.js` → `window.PLANNER_GOOGLE.clientId`. Leave it empty to hide the feature. If people see "blocked by your organization", a Workspace admin can mark the Client ID as **Trusted** under *Admin console → Security → API controls → App access control*.

## How data is saved

- Everything a person types is saved instantly in their own browser on that device (`localStorage`). There's no DayPlanner server, account or database.
- Hosting only delivers the app's files. GitHub never sees anyone's tasks, journal or money.
- The only outside connection the app can make is to Google's calendar service, and only for people who choose to connect their calendar.
- Each device keeps its own copy. To move to another device: **Settings → Back up now**, then **Restore from backup** on the other device.
- Fonts are the ones already built into each device, so nothing is fetched from font services.

## Backups

Because the planner lives in the browser, clearing browsing data or losing the device would erase it. DayPlanner guards against that:

- **Back up now** (Settings → Backups, or the reminder on Today) creates an **always-encrypted** file, protected by the passcode or a backup password. On phones it opens the share sheet to save straight to iCloud Drive or Google Drive; on laptops it downloads into a folder that can sync with OneDrive or iCloud.
- A gentle reminder appears when a backup is due (weekly by default, adjustable).
- The app asks the browser to keep its storage persistent so it isn't cleared automatically when space runs low.
- **Restore** on any device: open DayPlanner, go to Settings → Restore from backup, choose the file and enter its password.

The file is encrypted before it leaves the app, so the cloud service storing it only ever sees scrambled data.

## Security

- **Locked-down network access.** A strict Content Security Policy lets the app load only its own files and connect only to Google's calendar endpoints (`www.googleapis.com`, plus `oauth2.googleapis.com` to cancel access on disconnect). It can't load outside scripts or fonts, or be embedded in another site. There are no trackers, analytics, ads or accounts.
- **Optional passcode (Settings → Privacy & security).** It encrypts everything on the device with AES-256-GCM, using a key derived from the passcode (PBKDF2-SHA-256, 600,000 rounds). The passcode is never stored. The planner locks itself after a chosen idle time, and repeated wrong guesses are slowed down. A forgotten passcode can't be recovered by anyone.
- **Untrusted input is cleaned.** Every load, every restored backup and every synced calendar event is checked field by field, and all text is escaped before display.
- **Private notifications.** By default, reminders on the lock screen don't show event names.
- **Work devices:** the planner is a website, so it follows the browser's normal rules. On a company-managed laptop, IT tools may be able to see browser activity, as with any site.
- `_headers` adds the same protections as HTTP headers on hosts that support it (Netlify, Cloudflare Pages).

## Install on a phone or laptop

Open the live link, then:
- **iPhone (Safari):** Share → **Add to Home Screen**
- **Android (Chrome):** ⋮ → **Install app**
- **Laptop (Chrome or Edge):** the install icon in the address bar

It opens full screen and works offline. Reminders work while DayPlanner is open in a tab or as an installed app.

## Changing the planners (`planner.config.js`)

Everything people see by default lives in one commented file: pages and their names, Today cards, the daily counter (water, coffee, tea…), task area names, checklists, starter habits, spending categories, example phrases, daily tips, colours and the Google Calendar setting.

**To change something:** open `planner.config.js` on GitHub → click the pencil ✏️ → edit the words in quotes → **Commit changes**. Planners pick it up the next time they're opened (about a minute after you save).

- Only what you changed is applied. If someone has already customised a setting themselves, theirs is replaced only when you change that same setting.
- Nobody's tasks, notes or history are ever touched.
- If the file has a typo, planners simply keep their current setup until it's fixed. Nothing breaks.

## Run your own copy

1. Fork this repository (or download it).
2. Turn on **Settings → Pages → Deploy from branch (main)** in your fork, or drag the folder onto https://app.netlify.com/drop.
3. Edit `planner.config.js` to suit the people you're giving it to.

To try it on your own computer, run `serve.ps1` and open http://localhost:5173:

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

## Under the hood

Plain HTML, CSS and JavaScript, with no dependencies and no build step:

- `planner.config.js`: the editions, their defaults and the Google Calendar setting (the file you edit)
- `index.html`: the page shell and security policy
- `styles.css`: themes (CSS variables at the top) and layout
- `app.js`: data, the quick-capture parser, Google Calendar sync, and one function per page in `VIEWS`
- `gift.html`, `gift.css`, `gift.js`: the gift reveal and link maker
- `oauth.html`, `oauth.js`: the page Google returns to after sign-in
- `sw.js` and `manifest.webmanifest`: offline support and installing as an app

Ideas for later: recurring tasks and events, and a shared team view.

## License

MIT. Free to use, change and share, including as a gift.
