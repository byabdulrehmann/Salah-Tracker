# Siraj — Salah & Tahajjud Tracker

A calm, private website and mobile app for keeping a consistent rhythm of the five daily prayers and
Tahajjud across the month.

**Live:** https://salah-tracker-psi.vercel.app

## Features

- Daily check-in for Fajr, Dhuhr, Asr, Maghrib and Isha, marked on time, late or missed, for today or any past day
- Prayer times calculated on the device from your location, with 12 calculation methods and both Asr rules
- Prayer-time reminders in the mobile app
- Tahajjud tracking alongside the daily prayers
- Streaks, a week grid, a month-by-month history, and weekly insights
- One account for both: what you log on the phone appears on the website
- Consistency forecast API: a transparent, rule-based score that estimates the risk of missing
  Tahajjud from the weekday, the previous night, late-night activity and the 7-day streak,
  and suggests one small intervention
- Email sign-up, login, password reset and account deletion with Supabase Auth

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Base UI, Lucide icons |
| Backend | Supabase (Postgres, Auth) via `@supabase/ssr` |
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
app/                 pages, auth routes and API routes (forecast, monthly archive cron)
components/          UI components
lib/salah.ts         dates, prayer times and statistics, shared by both apps
lib/use-records.ts   loading and saving, shared by both apps
lib/supabase/        browser, server and middleware Supabase clients
mobile/              Expo app
lib/ml/              consistency forecast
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

Run `supabase/schema.sql`, then `supabase/functions.sql`, in the Supabase SQL editor. For password reset, add
`https://<your-site>/auth/callback**` to the redirect URLs in Supabase Auth. Then:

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
