// Run with: pnpm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, addMonths, DEFAULT_PREFS, monthGrid, monthStats, parsePrefs, prayerBreakdown, prayerTimes, streak, timeUntil, upcomingPrayers, weeklyStats, weekOf, type Records } from './salah.ts'

const full = { fajr: 'on_time', dhuhr: 'late', asr: 'on_time', maghrib: 'on_time', isha: 'on_time' } as const
const today = '2026-03-02'
const lahore = { ...DEFAULT_PREFS, lat: 31.52, lng: 74.36, method: 'Karachi', madhab: 'hanafi' } as const

test('dates cross months, years and leap days', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2028-03-01', -1), '2028-02-29')
  assert.equal(addMonths('2026-01', -1), '2025-12')
  assert.deepEqual([weekOf('2026-03-01')[0], weekOf('2026-03-01')[6]], ['2026-02-23', '2026-03-01'])
  assert.deepEqual(monthGrid('2026-03').slice(0, 7), [null, null, null, null, null, null, '2026-03-01'])
  assert.equal(monthGrid('2026-02').filter(Boolean).length, 28)
})

test('streak counts late, ignores an unfinished today, stops at a miss', () => {
  const records: Records = {
    prayers: { '2026-02-26': { ...full, isha: 'missed' }, '2026-02-27': full, '2026-02-28': full, '2026-03-01': full, [today]: { fajr: 'on_time' } },
    tahajjud: { '2026-02-28': true, '2026-03-01': true, [today]: false },
  }
  assert.equal(streak(records, today), 3)
  assert.equal(streak({ ...records, prayers: { ...records.prayers, [today]: full } }, today), 4)
})

test('statistics start at the first entry and never count the future', () => {
  const records: Records = { prayers: { '2026-01-01': { fajr: 'pending' }, '2026-03-01': full, [today]: {} }, tahajjud: { '2026-03-01': true } }
  assert.deepEqual(monthStats(records, '2026-03', today), { percent: 50, average: 2.5, nights: 1 })
  assert.equal(monthStats(records, '2026-02', today), null)
  assert.equal(weeklyStats(records, today).length, 1)
  assert.deepEqual(prayerBreakdown(records, today)[0], { key: 'fajr', name: 'Fajr', on_time: 1, late: 0, missed: 0, pending: 1 })
  assert.equal(monthStats({ prayers: {}, tahajjud: {} }, '2026-03', today), null)
})

test('prayer times are in order, and Hanafi Asr is later', () => {
  const times = Object.values(prayerTimes(lahore, today)!).map(Number)
  assert.deepEqual(times, [...times].sort((a, b) => a - b))
  assert.ok(prayerTimes(lahore, today)!.asr > prayerTimes({ ...lahore, madhab: 'shafi' }, today)!.asr)
  // Lahore, 2 March: Fajr is about 5:04 AM Pakistan time (UTC+5)
  assert.ok(Math.abs(times[0] - Date.parse('2026-03-02T00:04:00Z')) < 10 * 60_000)
  assert.equal(prayerTimes(DEFAULT_PREFS, today), null)
  assert.equal(prayerTimes({ ...lahore, lat: 89 }, '2026-12-21'), null)
})

test('upcoming prayers are all in the future', () => {
  const now = new Date('2026-03-02T09:00:00Z')
  const next = upcomingPrayers(lahore, now, 2)
  assert.ok(next.length >= 5 && next.every(({ time }) => time > now))
})

test('stored preferences are validated', () => {
  assert.deepEqual(parsePrefs('not json'), DEFAULT_PREFS)
  assert.deepEqual(parsePrefs('{"lat":999,"lng":1,"method":"toString"}'), DEFAULT_PREFS)
  assert.equal(parsePrefs('{"lat":31.5,"lng":74.3}').lat, 31.5)
})

test('time until the next prayer reads naturally', () => {
  const now = new Date('2026-12-25T12:00:00')
  const after = (minutes: number) => timeUntil(new Date(now.getTime() + minutes * 60_000), now)
  assert.deepEqual([after(0.2), after(59), after(60), after(80)], ['1 min', '59 min', '1 h', '1 h 20 min'])
})
