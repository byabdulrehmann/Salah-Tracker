# Siraj: Salah Tracker

A mobile app for keeping track of the five daily prayers and Tahajjud, and the website that introduces it.

**Live:** https://siraj-salah.vercel.app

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
| Framework | Next.js (App Router), React, TypeScript |
| UI | Tailwind CSS, Lucide icons |
| Backend | Supabase (Postgres, Auth) |
| Mobile | Expo, React Native (iOS and Android) |
| Prayer times | `adhan` |
| Hosting | Vercel, with a monthly cron job |

## Data and security

- Schema in [`supabase/schema.sql`](supabase/schema.sql): `profiles`, `daily_prayers`,
  `tahajjud_logs` and `archived_months`, with check constraints on every enumerated field
- Row Level Security on every table: each user can only read and write their own rows
- Two functions in [`supabase/functions.sql`](supabase/functions.sql): the monthly archive (service role only) and
  account deletion (a user can only delete themselves)
- Your location is stored only on your device
- Server-side input validation on the API routes; the cron endpoint is protected by a bearer secret
- Security headers configured in `next.config.mjs`

## Project structure

```
app/                 features page, the two pages opened from emails, monthly archive cron
components/          website components
lib/theme.ts         colours, shared by the website and the app
lib/salah.ts         dates, prayer times and statistics
lib/use-records.ts   loading and saving
mobile/              Expo app
supabase/            database schema, RLS policies and functions
```

## Getting started

```bash
pnpm install
```

Create `.env.local` with your Supabase project settings:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
CRON_SECRET=...
SUPABASE_SERVICE_ROLE_KEY=...   # server only, used by the monthly archive
```

Run `supabase/schema.sql`, then `supabase/functions.sql`, in the Supabase SQL editor. For the emailed links, add
`https://<your-site>/**` to the redirect URLs in Supabase Auth. Then:

```bash
pnpm dev
```

Run the tests with `pnpm test` (Node 22.18 or later).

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
