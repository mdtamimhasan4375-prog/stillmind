# StillMind — Meditation, Sleep & Breathwork

A complete, original meditation app/service website for Bangladesh, built as a static
HTML/CSS/JS project (GitHub Pages compatible, no build step).

## Pages
- `index.html` — home: today's session, breathing widget, categories, featured sessions, courses, sleep band, teachers, reviews, pricing
- `library.html` — 24 guided sessions with search, category/duration/level filters, sorting, favourites
- `session.html` — meditation player: play/pause, seek, progress ring, breathing guide, WebAudio ambient tone, sleep timer, completion logging
- `courses.html` — 6 multi-day programs with enrolment and day-by-day progress
- `sleep.html` — 8 sleep stories & soundscapes
- `teachers.html` — 6 teachers with bios and their sessions
- `pricing.html` / `checkout.html` — plans in ৳, monthly/yearly toggle, promo codes, bKash/Nagad/card checkout with confirmation reference
- `login.html` / `signup.html` / `forgot.html` — local accounts (salted SHA-256 hash in the browser only; passwords are never sent anywhere or stored in plain text)
- `dashboard.html` — streaks, total minutes, weekly chart, history, favourites, mood check-in, journal, daily goal & reminder settings, subscription
- `about.html`, `contact.html`, `faq.html`

All personal data (account, favourites, history, journal, settings) persists in the
browser's localStorage under `sm_`-prefixed keys. Dark/light theme toggle is persisted.
Images are free-license Pexels photographs — see `images/SOURCES.md`.
