# 🌸 DayPlanner

A gentle, free and open-source planner for your day, your work and you.
No account, no subscription, no build step: just open it and start. Everything stays on your device.

## What's inside

| Page | What it does |
|---|---|
| **Today** | Greeting, quick capture, today's schedule, **Work** and **Home & me** task lists, habits, water, mood, a self-care checklist, money left, current book and focus minutes |
| **Quick capture** | Type it the way you'd say it, and it files itself: `dentist fri 3pm` → calendar, `work: send deck by tomorrow` → work task, `groceries $42` → money, `2 glasses of water` → water, `read 15 pages` → books, `slept 7 hours` → sleep, `did read` → habit |
| **Calendar** | Month view, colour-coded by Work / Home / Me, with each day's events and due tasks |
| **Tasks** | Work, Home and Me lists, priorities (★), due dates, notes, overdue / today / coming up / someday |
| **Habits** | 14-day check grid and forgiving streaks: every 7 check-ins earn a free missed day (up to 3 saved) |
| **Journal** | Mood, a few lines, gratitude and sleep per day, plus a history of past entries |
| **Money** | Monthly budget, what's left (and per day), spending by category, auto-categorised |
| **Books** | Reading now with progress bars, page logging and a shelf of finished books |
| **Dreams** | Vision board with photos and a "next step" for each, which can go straight onto the to-do list |
| **Focus** | Pomodoro timer (25/5, 50/10, 15/3) tied to work tasks, with a weekly chart |
| **Sunday reset** | Week stats, plus what went well, what can wait, three priorities for next week (optionally added as Monday tasks) and one thing just for you |
| **Settings** | Name, a self-care list, reminders, budget and currency, backup and restore |
| **Look & feel** | 8 colour themes (2 dark) or your own accent colour; living backgrounds (a sky that follows the time of day, Aurora, Petals, Cozy rain, Plain, or your own photo); frosted glass panels with transparency and blur sliders; the menu on the left, on the right, as a top bar or as a dock, optionally icons only; Classic, Modern or Rounded type; Cozy or Compact spacing; Motion set to Auto, Full, Gentle or Still |
| **Little delights** | Page transitions, a flower that blooms as the day gets done, confetti for milestones, water glasses that fill and ripple, a sliding menu highlight, a soft light following the pointer on glass |

Keyboard: press `/` or `n` anywhere to jump to quick capture.

## Use it

**On this computer:** right-click `serve.ps1` → *Run with PowerShell* (or run the command below), then open http://localhost:5173.

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

**On her phone and laptop (recommended):** host the folder for free and open the link on each device:

- **GitHub Pages:** create a public repo, upload these files, then go to *Settings → Pages → Deploy from branch (main)*.
- **Netlify Drop:** drag this folder onto https://app.netlify.com/drop.

Then, on the phone, choose **Share → Add to Home Screen** (iPhone, Safari) or **⋮ → Install app** (Android, Chrome). It opens full screen and works offline.

## How your data is saved

- Everything she types is saved instantly in her browser's own storage on that device (`localStorage`). There is no server, account or database, and nothing is uploaded.
- Hosting only delivers the app's files (HTML, CSS, JS). The host never sees her tasks, journal or money.
- Each device keeps its own copy. To move from phone to laptop: **Settings → Download backup**, then **Restore from backup** on the other device.
- Clearing the browser's site data, or uninstalling the home-screen app, erases it, so download a backup now and then.
- The app makes no outside requests at all. Even the fonts are the ones built into her device.

## Security

- **No network access except Google Calendar.** A strict Content Security Policy only lets the app load its own files, and the only server it may contact is Google's calendar service, used solely if someone connects their calendar (read-only, see below). It cannot load outside scripts or fonts, or be embedded in another site. There are no trackers, analytics, ads or accounts.
- **Optional passcode (Settings → Privacy & security).** It encrypts everything on the device with AES-256-GCM, using a key derived from the passcode (PBKDF2-SHA-256, 600,000 rounds). The passcode is never stored. The planner locks automatically after a chosen idle time, and repeated wrong guesses are slowed down. Backups made while a passcode is set are encrypted too. A forgotten passcode cannot be recovered by anyone.
- **Untrusted input is cleaned.** Every load and every restored backup is validated field by field, and all text is escaped before display.
- **Private notifications.** By default, reminders on the lock screen don't show event names.
- `_headers` adds the same protections as HTTP headers on Netlify and Cloudflare Pages.

## Backups (if browser data is cleared)

The planner lives in the browser, so clearing browsing data or losing the device would erase it. DayPlanner guards against that:

- **Back up now** (Settings → Backups, or the reminder on Today) creates an **always-encrypted** file, using her passcode or a backup password. On phones it opens the share sheet so she can save straight to iCloud Drive or Google Drive; on laptops it downloads into a folder she can sync with OneDrive or iCloud.
- A gentle reminder appears when a backup is due (every week by default; adjustable).
- The app asks the browser to keep its storage persistent so it isn't cleared automatically when space is low.
- **Restore** on any device: open DayPlanner, Settings → Restore from backup, choose the file, enter its password.

Because the file is encrypted before it leaves the app, the cloud service storing it only ever sees scrambled data.

## Editions: Personal and Work

DayPlanner comes in two editions, set up in `planner.config.js`:

| | Personal | Work |
|---|---|---|
| Pages | Today, Calendar, Tasks, Habits, Journal, Money, Books, Dreams, Focus, Sunday reset | Today, Calendar, Tasks, Focus, Routines, Goals, Weekly review, Work log |
| Daily counter | 💧 Water, aim for 8 | ☕ Coffee, stay under 3 |
| Extras | Self-care list, reading, budget | “Copy my standup” update, Friday weekly review, breaks checklist |
| Colours | Blossom | Ocean |

Both include the built-in **Guide** (menu → Guide), which explains every feature and adapts to the pages that planner shows. Anyone can switch edition, or reshape their own planner, in **Settings → Make it yours**.

## The gift page

`gift.html` is an animated reveal: an envelope, then your letter writing itself, then a gift box that opens into DayPlanner.

1. Open `gift.html#make` on your hosted site.
2. Choose **Someone I love** (romantic style, opens the Personal edition) or **A colleague or team** (professional blue style, opens the Work edition).
3. Write your note, press **Make the link**, and send it in a message or email. One link works for a whole team: everyone who opens it gets their own private planner.

The note lives only in the part after `#`, which browsers never send to the server, so it's never stored on GitHub or anywhere else.

## Google Calendar (optional, read-only)

When a Google OAuth Client ID is set in `planner.config.js`, everyone gets **Settings → Google Calendar → Connect**. After one sign-in on Google's own page, their meetings appear on Today and in the Calendar with a **Join** button for Google Meet (and Zoom, Teams or Webex links). They are also included in reminders and in *Copy my standup*. Events refresh by themselves while DayPlanner is open. Because there is no DayPlanner server, Google asks for a quick sign-in again after an hour away; one tap on **↻ Update from Google** handles it.

**What it can and can't do**
- Scope `calendar.events.readonly`: it can read events and **can never create, change or delete anything**.
- No Google code runs inside DayPlanner. Sign-in happens in a Google pop-up, and `oauth.html` hands the short-lived token to the planner only after checking a one-time random code (the `state` value), so another site can't inject a sign-in.
- The token is kept in memory and this tab's session storage only, never in saved data or backups. Events go from Google straight to the device; only title, time, location and the join/calendar links are kept. Every link is checked against a list of known meeting sites before it is shown.
- The security policy allows connections only to `www.googleapis.com` (calendar) and `oauth2.googleapis.com` (to cancel access on Disconnect). Everything else stays blocked.
- **Disconnect** removes all synced events from the device and asks Google to cancel the access.

**One-time setup (about 10 minutes, done by the owner in a browser)**
1. Sign in to <https://console.cloud.google.com> with your **work Google Workspace account** and create a project (for example "DayPlanner").
2. **APIs & Services → Library**: enable **Google Calendar API**.
3. **Google Auth Platform → Branding / Audience** (the "OAuth consent screen"): choose **Internal**. Only people in your company can then sign in, and Google's app review isn't needed. Add the app name and a support email.
4. **Data access**: add the scope `.../auth/calendar.events.readonly`.
5. **Clients → Create client → Web application**.
   - Authorised JavaScript origins: `https://vinjalpatel6.github.io`
   - Authorised redirect URIs: `https://vinjalpatel6.github.io/dayplanner/oauth.html`
6. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`; it is public, not a secret) into `planner.config.js` → `window.PLANNER_GOOGLE.clientId` and commit. Everyone sees the Connect button on their next visit.

If sign-in says the app is blocked, your Workspace admin may need to allow it under **Admin console → Security → API controls → App access control** (search for the Client ID and mark it Trusted).

## Changing the planners (`planner.config.js`)

Everything people see by default lives in one commented file: pages and their names, Today cards, the daily counter (water, coffee, tea…), task area names, checklists, starter habits, spending categories, example phrases, daily tips and colours.

**To change something:** open `planner.config.js` on GitHub → click the pencil ✏️ → edit the words in quotes → **Commit changes**. Planners pick it up the next time they're opened (about a minute after you save).

- Only what you changed is applied. If someone already customised that setting themselves, theirs is replaced only when you change that same setting.
- Nobody's tasks, notes or history are ever touched.
- If the file has a typo, planners simply keep their current setup until it's fixed. Nothing breaks.

## Under the hood

It's plain HTML, CSS and JavaScript with no dependencies:

- `planner.config.js`: the editions and their defaults (the file you edit)
- `index.html`: the page shell
- `styles.css`: themes (CSS variables at the top) and layout
- `app.js`: data, the quick-capture parser, and one function per page in `VIEWS`
- `gift.html`, `gift.css`, `gift.js`: the gift reveal and link maker
- `sw.js` and `manifest.webmanifest`: offline support and phone install

Ideas for later: recurring tasks and events, calendar import, and a shared team calendar.

## License

MIT. Free to use, change and share.
