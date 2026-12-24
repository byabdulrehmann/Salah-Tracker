// Pure logic shared by the website and the mobile app. Dates are local calendar days, 'YYYY-MM-DD'.
import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PrayerTimes } from 'adhan'

export const PRAYERS = [
  { key: 'fajr', name: 'Fajr', arabic: 'الفجر', reminder: 'The day begins here. Rise gently.' },
  { key: 'dhuhr', name: 'Dhuhr', arabic: 'الظهر', reminder: 'Midday prayer time. Pause for a moment.' },
  { key: 'asr', name: 'Asr', arabic: 'العصر', reminder: 'Mid-afternoon prayer time. Get ready.' },
  { key: 'maghrib', name: 'Maghrib', arabic: 'المغرب', reminder: 'The sun has set. Time to pray.' },
  { key: 'isha', name: 'Isha', arabic: 'العشاء', reminder: 'Close the day with prayer.' },
] as const

export const METHODS = {
  MuslimWorldLeague: 'Muslim World League',
  Karachi: 'University of Islamic Sciences, Karachi',
  UmmAlQura: 'Umm al-Qura, Makkah',
  Egyptian: 'Egyptian General Authority',
  NorthAmerica: 'ISNA, North America',
  MoonsightingCommittee: 'Moonsighting Committee',
  Dubai: 'Dubai',
  Kuwait: 'Kuwait',
  Qatar: 'Qatar',
  Singapore: 'Singapore',
  Turkey: 'Diyanet, Turkey',
  Tehran: 'Tehran',
} as const

export type PrayerKey = (typeof PRAYERS)[number]['key']
export type Status = 'on_time' | 'late' | 'missed' | 'pending'
export type Records = {
  prayers: Record<string, Partial<Record<PrayerKey, Status>>>
  tahajjud: Record<string, boolean>
}
export type Prefs = {
  lat: number | null
  lng: number | null
  method: keyof typeof METHODS
  madhab: 'shafi' | 'hanafi'
  reminders: boolean
}

export const STATUS_LABEL = { on_time: 'On time', late: 'Late', missed: 'Missed', pending: 'Not logged' } as const
export const PREFS_KEY = 'siraj.prefs'
export const DEFAULT_PREFS: Prefs = { lat: null, lng: null, method: 'MuslimWorldLeague', madhab: 'shafi', reminders: false }

export function validCoords(lat: unknown, lng: unknown) {
  return typeof lat === 'number' && typeof lng === 'number' && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
}

export function parsePrefs(json: string | null): Prefs {
  try {
    const raw = JSON.parse(json ?? '{}')
    const located = validCoords(raw.lat, raw.lng)
    return {
      lat: located ? raw.lat : null,
      lng: located ? raw.lng : null,
      method: Object.hasOwn(METHODS, raw.method) ? raw.method : DEFAULT_PREFS.method,
      madhab: raw.madhab === 'hanafi' ? 'hanafi' : 'shafi',
      reminders: raw.reminders === true,
    }
  } catch {
    return DEFAULT_PREFS
  }
}

// --- dates ---

export function dayKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Noon, so a daylight-saving change can never move it to another day.
export function toDate(day: string) {
  return new Date(`${day}T12:00:00`)
}

export function addDays(day: string, count: number) {
  const date = toDate(day)
  date.setDate(date.getDate() + count)
  return dayKey(date)
}

export function addMonths(month: string, count: number) {
  const date = toDate(`${month}-01`)
  date.setMonth(date.getMonth() + count)
  return dayKey(date).slice(0, 7)
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

export function weekOf(day: string) {
  const monday = addDays(day, -((toDate(day).getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** Days of a 'YYYY-MM' month, led by nulls so that the grid starts on Monday. */
export function monthGrid(month: string): (string | null)[] {
  const first = toDate(`${month}-01`)
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return [
    ...Array<null>((first.getDay() + 6) % 7).fill(null),
    ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ]
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const shortFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
export const formatDay = (day: string) => dayFormat.format(toDate(day))
export const formatShort = (day: string) => shortFormat.format(toDate(day))
export const formatMonth = (month: string) => monthFormat.format(toDate(`${month}-01`))
export const formatTime = (time: Date) => timeFormat.format(time)
export const greeting = (name: string) => `Assalam O Alaikum${name && `, ${name}`}`

export function timeUntil(time: Date, now: Date) {
  const minutes = Math.max(1, Math.ceil((time.getTime() - now.getTime()) / 60_000))
  return [minutes >= 60 && `${Math.floor(minutes / 60)} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ')
}

// --- prayer times ---

/** Null without a location, or where the sun gives no valid times (near the poles). */
export function prayerTimes(prefs: Prefs, day: string): Record<PrayerKey, Date> | null {
  if (prefs.lat === null || prefs.lng === null) return null
  const place = new Coordinates(prefs.lat, prefs.lng)
  const params = CalculationMethod[prefs.method]()
  params.madhab = prefs.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi
  params.highLatitudeRule = HighLatitudeRule.recommended(place)
  const { fajr, dhuhr, asr, maghrib, isha } = new PrayerTimes(place, toDate(day), params)
  const times = { fajr, dhuhr, asr, maghrib, isha }
  return Object.values(times).every((time) => Number.isFinite(time?.getTime())) ? times : null
}

export function upcomingPrayers(prefs: Prefs, now: Date, days: number) {
  return Array.from({ length: days }, (_, i) => addDays(dayKey(now), i)).flatMap((day) => {
    const times = prayerTimes(prefs, day)
    return times ? PRAYERS.map((prayer) => ({ ...prayer, time: times[prayer.key] })).filter(({ time }) => time > now) : []
  })
}

// --- statistics ---

const isOffered = (status?: Status) => status === 'on_time' || status === 'late'

export function offeredCount(records: Records, day: string) {
  return PRAYERS.filter(({ key }) => isOffered(records.prayers[day]?.[key])).length
}

function firstDay(records: Records) {
  const logged = [
    ...Object.keys(records.prayers).filter((day) => Object.values(records.prayers[day]).some((status) => status !== 'pending')),
    ...Object.keys(records.tahajjud).filter((day) => records.tahajjud[day]),
  ]
  return logged.length ? logged.reduce((a, b) => (a < b ? a : b)) : null
}

/** Days in a row with all five offered. An unfinished today does not break it. */
export function streak(records: Records, today: string) {
  let day = offeredCount(records, today) === 5 ? today : addDays(today, -1)
  let count = 0
  while (offeredCount(records, day) === 5) {
    count++
    day = addDays(day, -1)
  }
  return count
}

/** Totals between two days, ignoring days before the first entry and after today. */
export function periodStats(records: Records, from: string, to: string, today: string) {
  const first = firstDay(records)
  const start = first && first > from ? first : from
  const end = to < today ? to : today
  if (!first || start > end) return null
  const days = Array.from({ length: daysBetween(start, end) + 1 }, (_, i) => addDays(start, i))
  const offered = days.reduce((sum, day) => sum + offeredCount(records, day), 0)
  return {
    percent: Math.round((offered / (days.length * 5)) * 100),
    average: offered / days.length,
    nights: days.filter((day) => records.tahajjud[day]).length,
  }
}

export function monthStats(records: Records, month: string, today: string) {
  return periodStats(records, `${month}-01`, addDays(`${addMonths(month, 1)}-01`, -1), today)
}

/** Seven-day blocks ending today, oldest first, starting from the first entry. */
export function weeklyStats(records: Records, today: string, weeks = 12) {
  return Array.from({ length: weeks }, (_, i) => {
    const to = addDays(today, -7 * (weeks - 1 - i))
    const from = addDays(to, -6)
    const stats = periodStats(records, from, to, today)
    return stats && { from, to, ...stats }
  }).filter((week) => week !== null)
}

export function prayerBreakdown(records: Records, today: string, days = 30) {
  const first = firstDay(records)
  const span = first ? Math.max(0, Math.min(days, daysBetween(first, today) + 1)) : 0
  return PRAYERS.map(({ key, name }) => {
    const counts = { on_time: 0, late: 0, missed: 0, pending: 0 }
    for (let i = 0; i < span; i++) counts[records.prayers[addDays(today, -i)]?.[key] ?? 'pending']++
    return { key, name, ...counts }
  })
}
