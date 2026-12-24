import { useState } from 'react'
import { ChevronLeft, ChevronRight, Clock3, Flame, MapPin } from 'lucide-react'
import { forecast } from '@/lib/ml/consistency'
import { addDays, dayKey, formatDay, formatTime, monthStats, offeredCount, PRAYERS, prayerTimes, STATUS_LABEL, streak, tahajjudStreak, toDate, upcomingPrayers, weekOf, type Prefs, type Records } from '@/lib/salah'
import type { RecordsApi } from '@/lib/use-records'

const CHOICES = ['on_time', 'late', 'missed'] as const

type Props = { records: Records; api: RecordsApi; prefs: Prefs; now: Date; day: string; onDay: (day: string) => void; onSettings: () => void }

export default function TodayView({ records, api, prefs, now, day, onDay, onSettings }: Props) {
  const [lateNight, setLateNight] = useState(false)
  const today = dayKey(now)
  const times = prayerTimes(prefs, day)
  const next = upcomingPrayers(prefs, now, 2)[0]
  const offered = offeredCount(records, day)
  const month = monthStats(records, today.slice(0, 7), today)
  const week = weekOf(day)
  const nights = week.filter((d) => records.tahajjud[d]).length
  const prayedTonight = Boolean(records.tahajjud[day])
  const outlook = forecast({
    weekday: toDate(addDays(today, 1)).getDay(),
    priorTahajjud: Boolean(records.tahajjud[today]),
    lateNightActivity: lateNight,
    streak7: Math.min(7, tahajjudStreak(records, today)),
  })

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <section className="glass-panel">
          <p className="eyebrow">{day === today ? 'Today' : formatDay(day)}</p>
          <p className="mt-3 font-serif text-4xl">{offered} <span className="text-lg text-muted-foreground">of 5 prayers</span></p>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-cell"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${offered * 20}%` }} /></div>
          {next
            ? <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><Clock3 size={15} className="text-primary" />{next.name} at {formatTime(next.time)}</p>
            : <button onClick={onSettings} className="mt-5 flex items-center gap-2 text-sm text-primary"><MapPin size={15} />Set your location for prayer times</button>}
        </section>
        <section className="glass-panel">
          <p className="eyebrow">Your rhythm</p>
          <p className="mt-3 flex items-center gap-3 font-serif text-4xl"><Flame size={26} className="text-primary" />{streak(records, today)} <span className="text-lg text-muted-foreground">day streak</span></p>
          <dl className="mt-6 grid grid-cols-3 gap-2 border-t border-white/8 pt-4 text-center">
            {[['this month', month ? `${month.percent}%` : '–'], ['prayers a day', month ? month.average.toFixed(1) : '–'], ['Tahajjud', month ? month.nights : '–']].map(([label, value]) =>
              <div key={label} className="flex flex-col-reverse"><dt className="stat-label">{label}</dt><dd className="stat-number">{value}</dd></div>)}
          </dl>
        </section>
      </div>

      <section className="glass-panel">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">{day === today ? 'Daily salah' : formatDay(day)}</h2>
          <div className="flex items-center gap-2">
            {day !== today && <button onClick={() => onDay(today)} className="px-2 text-sm text-primary">Today</button>}
            <button onClick={() => onDay(addDays(day, -1))} className="icon-button" aria-label="Previous day"><ChevronLeft size={17} /></button>
            <button onClick={() => onDay(addDays(day, 1))} disabled={day >= today} className="icon-button" aria-label="Next day"><ChevronRight size={17} /></button>
          </div>
        </div>
        <ul className="divide-y divide-white/8">
          {PRAYERS.map(({ key, name, arabic }) => {
            const status = records.prayers[day]?.[key] ?? 'pending'
            return (
              <li key={key} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div className="flex items-baseline gap-3">
                  <span className="w-20 font-serif text-lg">{name}</span>
                  <span lang="ar" dir="rtl" className="w-14 text-sm text-muted-foreground">{arabic}</span>
                  {times && <span className="text-sm tabular-nums text-muted-foreground">{formatTime(times[key])}</span>}
                </div>
                <div role="group" aria-label={`${name} status`} className="flex w-full gap-1.5 sm:w-auto">
                  {CHOICES.map((choice) =>
                    <button key={choice} aria-pressed={status === choice} onClick={() => api.setPrayer(day, key, status === choice ? 'pending' : choice)} className={`choice choice-${choice}`}>{STATUS_LABEL[choice]}</button>)}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="glass-panel flex items-center justify-between gap-4 border-primary/30">
        <div>
          <h2 id="tahajjud" className="font-serif text-2xl">Tahajjud</h2>
          <p className="mt-1 text-sm text-muted-foreground">{nights} {nights === 1 ? 'night' : 'nights'} {day === today ? 'this' : 'that'} week</p>
        </div>
        <button role="switch" aria-checked={prayedTonight} aria-labelledby="tahajjud" onClick={() => api.setTahajjud(day, !prayedTonight)} className="switch"><span /></button>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="glass-panel">
          <h2 className="mb-5 font-serif text-2xl">Week</h2>
          <div className="week-grid">
            <span />
            {week.map((d) => <span key={d} className={`text-center text-xs ${d === day ? 'text-primary' : 'text-muted-foreground'}`}>{toDate(d).toLocaleDateString('en-GB', { weekday: 'short' })}</span>)}
            {PRAYERS.map(({ key, name }) => [
              <span key={key} className="font-serif text-sm">{name}</span>,
              ...week.map((d) => {
                const status = records.prayers[d]?.[key] ?? 'pending'
                const label = `${name}, ${formatDay(d)}: ${STATUS_LABEL[status]}`
                return <button key={key + d} disabled={d > today} onClick={() => onDay(d)} aria-label={label} title={label} className={`cell cell-${status}`} />
              }),
            ])}
          </div>
          <ul className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
            {[...CHOICES, 'pending' as const].map((status) => <li key={status} className="flex items-center gap-1.5"><span className={`cell cell-${status} !h-3 w-3 !rounded-sm`} />{STATUS_LABEL[status]}</li>)}
          </ul>
        </section>
        <section className="glass-panel">
          <h2 className="font-serif text-2xl">Tahajjud outlook</h2>
          <p className="mt-1 text-sm text-muted-foreground">Chance of missing tomorrow night</p>
          <p className="mt-4 font-serif text-4xl">{Math.round(outlook.probability * 100)}%</p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{outlook.intervention}</p>
          <label className="mt-5 flex items-center gap-3 text-sm"><input type="checkbox" checked={lateNight} onChange={(e) => setLateNight(e.target.checked)} className="size-4 accent-primary" />I will be up late tonight</label>
        </section>
      </div>
    </div>
  )
}
