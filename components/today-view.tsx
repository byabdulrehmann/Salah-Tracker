import { useState } from 'react'
import { Check, ChevronDown, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { locate } from '@/lib/locate'
import { addDays, dayKey, formatDay, formatTime, monthStats, offeredCount, PRAYERS, prayerTimes, STATUS_LABEL, streak, timeUntil, toDate, upcomingPrayers, weekOf, type PrayerKey, type Prefs, type Records } from '@/lib/salah'
import type { RecordsApi } from '@/lib/use-records'

const CHOICES = ['on_time', 'late', 'missed'] as const

type Props = { records: Records; api: RecordsApi; prefs: Prefs; onPrefs: (prefs: Prefs) => void; now: Date; day: string; onDay: (day: string) => void; onSettings: () => void }

export default function TodayView({ records, api, prefs, onPrefs, now, day, onDay, onSettings }: Props) {
  const [open, setOpen] = useState<PrayerKey | null>(null)
  const [locating, setLocating] = useState<'idle' | 'busy' | 'failed'>('idle')
  const today = dayKey(now)
  const times = prayerTimes(prefs, day)
  const next = upcomingPrayers(prefs, now, 2)[0]
  const month = monthStats(records, today.slice(0, 7), today)
  const week = weekOf(day)
  const tahajjud = Boolean(records.tahajjud[day])

  async function showTimes() {
    setLocating('busy')
    try {
      onPrefs({ ...prefs, ...(await locate()) })
      setLocating('idle')
    } catch {
      setLocating('failed')
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="panel-deep grid gap-7 sm:grid-cols-2 sm:items-end">
        {next
          ? <div>
              <p className="text-sm text-muted-foreground">Next prayer</p>
              <p className="mt-1 font-serif text-5xl">{next.name}</p>
              <p className="mt-3 text-lg tabular-nums">{formatTime(next.time)} <span className="text-primary">in {timeUntil(next.time, now)}</span></p>
            </div>
          : <div>
              <h2 className="font-serif text-3xl">See your prayer times</h2>
              <p role="status" className="mt-2 text-sm text-muted-foreground">{locating === 'failed' ? 'We could not get your location. You can set it in Settings.' : 'We use your location to work them out. It stays on this device.'}</p>
              <button onClick={locating === 'failed' ? onSettings : showTimes} disabled={locating === 'busy'} className="primary-button mt-5"><MapPin size={17} />{locating === 'busy' ? 'Finding you…' : locating === 'failed' ? 'Open Settings' : 'Use my location'}</button>
            </div>}
        <div>
          <p className="text-lg"><span className="font-medium tabular-nums">{offeredCount(records, today)} of 5</span> <span className="text-muted-foreground">prayed today</span></p>
          <div className="mt-3 flex gap-1.5" aria-hidden>{PRAYERS.map(({ key }) => <span key={key} className={`cell cell-${records.prayers[today]?.[key] ?? 'pending'} !h-2.5 flex-1 !rounded-full`} />)}</div>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
        <section className="panel">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl">{day === today ? 'Today' : formatDay(day)}</h2>
            <div className="flex items-center gap-2">
              {day !== today && <button onClick={() => onDay(today)} className="px-2 text-sm text-primary">Back to today</button>}
              <button onClick={() => onDay(addDays(day, -1))} className="icon-button" aria-label="Previous day"><ChevronLeft size={18} /></button>
              <button onClick={() => onDay(addDays(day, 1))} disabled={day >= today} className="icon-button" aria-label="Next day"><ChevronRight size={18} /></button>
            </div>
          </div>
          <ul className="divide-y divide-white/8">
            {PRAYERS.map(({ key, name }) => {
              const status = records.prayers[day]?.[key] ?? 'pending'
              const logged = status !== 'pending'
              const choose = (choice: typeof status) => { api.setPrayer(day, key, choice); setOpen(null) }
              const toggle = () => setOpen(open === key ? null : key)
              return (
                <li key={key} className="py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1"><p className="text-lg">{name}</p>{times && <p className="text-sm tabular-nums text-muted-foreground">{formatTime(times[key])}</p>}</div>
                    <button onClick={logged ? toggle : () => choose('on_time')} aria-label={logged ? `${name}: ${STATUS_LABEL[status]}. Change` : `Mark ${name} as prayed`} className={`mark-button flex items-center justify-center gap-1.5 status-${status}`}>
                      {(status === 'on_time' || status === 'late') && <Check size={16} />}{logged ? STATUS_LABEL[status] : 'Mark prayed'}
                    </button>
                    <button onClick={toggle} aria-expanded={open === key} aria-label={`More options for ${name}`} className="grid size-11 place-items-center rounded-xl text-muted-foreground hover:text-foreground"><ChevronDown size={18} className={`transition-transform ${open === key ? 'rotate-180' : ''}`} /></button>
                  </div>
                  {open === key && <div role="group" aria-label={`${name} status`} className="mt-3 flex gap-2">
                    {CHOICES.map((choice) => <button key={choice} aria-pressed={status === choice} onClick={() => choose(choice)} className={`choice ${status === choice ? `status-${choice}` : ''}`}>{STATUS_LABEL[choice]}</button>)}
                    {logged && <button onClick={() => choose('pending')} className="choice">Clear</button>}
                  </div>}
                </li>
              )
            })}
            <li className="flex items-center justify-between gap-4 pt-5">
              <div><p id="tahajjud" className="text-lg">Tahajjud</p><p className="text-sm text-muted-foreground">Optional night prayer</p></div>
              <button role="switch" aria-checked={tahajjud} aria-labelledby="tahajjud" onClick={() => api.setTahajjud(day, !tahajjud)} className="switch"><span /></button>
            </li>
          </ul>
        </section>

        <div className="flex flex-col gap-5">
          <dl className="panel grid grid-cols-3 gap-3 text-center">
            {[['Day streak', streak(records, today)], ['This month', month ? `${month.percent}%` : '0%'], ['Tahajjud nights', month?.nights ?? 0]].map(([label, value]) =>
              <div key={label} className="flex flex-col-reverse justify-end"><dt className="stat-label">{label}</dt><dd className="stat-number">{value}</dd></div>)}
          </dl>
          <section className="panel">
            <h2 className="mb-5 font-serif text-2xl">{week.includes(today) ? 'This week' : 'That week'}</h2>
            <div className="week-grid">
              <span />
              {week.map((d) => <span key={d} className={`text-center text-xs ${d === day ? 'text-primary' : 'text-muted-foreground'}`}>{toDate(d).toLocaleDateString('en-GB', { weekday: 'short' })}</span>)}
              {PRAYERS.map(({ key, name }) => [
                <span key={key} className="text-sm">{name}</span>,
                ...week.map((d) => {
                  const status = records.prayers[d]?.[key] ?? 'pending'
                  const label = `${name}, ${formatDay(d)}: ${STATUS_LABEL[status]}`
                  return <button key={key + d} disabled={d > today} onClick={() => onDay(d)} aria-label={label} title={label} className={`cell cell-${status}`} />
                }),
              ])}
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
              {[...CHOICES, 'pending' as const].map((status) => <li key={status} className="flex items-center gap-1.5"><span className={`cell cell-${status} !h-3 w-3 !rounded-sm`} />{STATUS_LABEL[status]}</li>)}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
