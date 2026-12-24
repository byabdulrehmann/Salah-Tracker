// Loads and saves a user's record. Shared by the website and the mobile app.
import { useCallback, useEffect, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { PrayerKey, Records, Status } from './salah'

const PAGE = 1000 // Supabase returns at most this many rows per request

async function allRows<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = []
  while (true) {
    const { data, error } = await page(rows.length, rows.length + PAGE - 1)
    if (error) throw error
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE) return rows
  }
}

// shortcut: loads the full history each time, move to a date range once users have several years of it
async function loadRecords(db: SupabaseClient): Promise<Records> {
  const [prayerRows, nightRows] = await Promise.all([
    allRows<{ prayer_date: string; prayer_name: PrayerKey; status: Status }>((from, to) =>
      db.from('daily_prayers').select('prayer_date, prayer_name, status').order('prayer_date').order('prayer_name').range(from, to)),
    allRows<{ log_date: string }>((from, to) => db.from('tahajjud_logs').select('log_date').order('log_date').range(from, to)),
  ])
  const records: Records = { prayers: {}, tahajjud: {} }
  for (const row of prayerRows) (records.prayers[row.prayer_date] ??= {})[row.prayer_name] = row.status
  for (const row of nightRows) records.tahajjud[row.log_date] = true
  return records
}

export function useRecords(db: SupabaseClient, userId: string) {
  const [records, setRecords] = useState<Records | null>(null)
  const [error, setError] = useState('')
  const saved = useRef<Records | null>(null)
  const queue = useRef(Promise.resolve())
  const waiting = useRef(0)

  // Requests run one at a time. When the last one ends, the screen shows exactly what the server has.
  const enqueue = useCallback((job: () => Promise<Records>, failure: string) => {
    waiting.current++
    queue.current = queue.current.then(async () => {
      try {
        saved.current = await job()
        setError('')
      } catch {
        setError(failure)
      }
      if (--waiting.current === 0) setRecords(saved.current)
    })
  }, [])

  const reload = useCallback(
    () => enqueue(() => loadRecords(db), 'Could not load your record. Check your connection.'),
    [db, enqueue],
  )

  useEffect(reload, [reload])

  const save = (change: (records: Records) => Records, request: () => PromiseLike<{ error: unknown }>) => {
    setRecords((current) => current && change(current))
    enqueue(async () => {
      const { error } = await request()
      if (error) throw error
      return change(saved.current!)
    }, 'That was not saved. Check your connection and try again.')
  }

  const setPrayer = (day: string, prayer: PrayerKey, status: Status) =>
    save(
      (r) => ({ ...r, prayers: { ...r.prayers, [day]: { ...r.prayers[day], [prayer]: status } } }),
      () => db.from('daily_prayers').upsert(
        { user_id: userId, prayer_date: day, prayer_name: prayer, status, completed_at: status === 'on_time' || status === 'late' ? new Date().toISOString() : null },
        { onConflict: 'user_id,prayer_date,prayer_name' },
      ),
    )

  const setTahajjud = (day: string, done: boolean) =>
    save(
      (r) => ({ ...r, tahajjud: { ...r.tahajjud, [day]: done } }),
      () => done
        ? db.from('tahajjud_logs').upsert({ user_id: userId, log_date: day }, { onConflict: 'user_id,log_date' })
        : db.from('tahajjud_logs').delete().eq('user_id', userId).eq('log_date', day),
    )

  return { records, error, reload, setPrayer, setTahajjud }
}

export type RecordsApi = ReturnType<typeof useRecords>

/** The current time, refreshed so that "today" and the next prayer stay right on a screen left open. */
export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])
  return now
}
