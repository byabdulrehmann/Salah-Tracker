# Siraj: Salah Tracker

A mobile app for keeping track of the five daily prayers and Tahajjud, and the website that introduces it.

**Website:** https://siraj-salah.vercel.app

![The Siraj homepage beside a phone showing the prayers for today](docs/website.webp)

## Features

- Daily check-in for Fajr, Dhuhr, Asr, Maghrib and Isha, marked on time, late or missed, for today or any past day
- Prayer times calculated on the device from your location, with 12 calculation methods and both Asr rules
- Prayer-time reminders in the mobile app
- Tahajjud tracking alongside the daily prayers
- Streaks, a week grid, a month-by-month history, and weekly insights
- Email sign-up, sign-in, password reset and account deletion, all in the app. The website has no sign-in

## Tech stack

| Layer | Technology |
|---|---|
| Website and server | Python, Flask, Jinja templates, with plain CSS and a little JavaScript for motion |
| App | Expo, React Native, TypeScript (iOS and Android) |
| Backend | Supabase (Postgres, Auth) |
| Prayer times | `adhan`, on the phone |
| Hosting | Vercel, with a monthly cron job |

## Data and security

- Schema in [`supabase/schema.sql`](supabase/schema.sql): `profiles`, `daily_prayers`,
  `tahajjud_logs` and `archived_months`, with check constraints on every enumerated field
- Row Level Security on every table: each user can only read and write their own rows
- Two functions in [`supabase/functions.sql`](supabase/functions.sql): the monthly archive (service role only) and
  account deletion (a user can only delete themselves)
- The waiting list in [`supabase/waitlist.sql`](supabase/waitlist.sql) can only be reached by the website's server
- Your location is stored only on your device
- The waiting list form is validated on the server; the cron endpoint is protected by a bearer secret
- Security headers, including a content security policy, are set in `app.py`

## Project structure

```
app.py               website routes, waiting list, monthly archive
content.py           the website's words, and the geometry of its drawings
templates/           pages
public/              styles, motion, fonts and pictures
tests/               website tests
mobile/              Expo app
mobile/theme.json    colours, shared by the app and the website
supabase/            database schema, access rules and functions
```

## Getting started

Run `schema.sql`, `functions.sql` and `waitlist.sql` from `supabase/` in the Supabase SQL editor. For the emailed links,
add `https://<your-site>/**` to the redirect URLs in Supabase Auth. Then, with Python 3.13:

```bash
python -m venv .venv
.venv/Scripts/activate        # on macOS and Linux: source .venv/bin/activate
pip install -r requirements.txt
flask run --debug
```

The features page works without any settings. The waiting list and password reset need the variables in `.env.example`.
Run the tests with `python -m unittest discover tests`.

### Mobile app

```bash
cd mobile
npm install
```

Copy `.env.example` to `.env.local` and fill in the same Supabase URL and publishable key, then:

```bash
npm start
```

Scan the QR code with Expo Go. For store builds, use `npx eas-cli build` from the `mobile` folder.
