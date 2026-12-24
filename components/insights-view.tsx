import { useState } from 'react'
import { formatShort, prayerBreakdown, weeklyStats, type Records } from '@/lib/salah'

type Point = { label: string; value: number; text: string }

function Chart({ points, max, area }: { points: Point[]; max: number; area?: boolean }) {
  const [active, setActive] = useState<number | null>(null)
  const x = (i: number) => ((i + 0.5) / points.length) * 100
  const y = (value: number) => 100 - (value / max) * 100
  const line = points.map(({ value }, i) => `${x(i)},${y(value)}`).join(' ')
  const shown = points[active ?? points.length - 1]

  return (
    <div onMouseLeave={() => setActive(null)}>
      <p className="mb-4 text-sm" aria-live="polite"><span className="font-serif text-2xl">{shown.text}</span> <span className="text-muted-foreground">week ending {shown.label}</span></p>
      <div className="flex gap-3">
        <div className="flex h-44 flex-col justify-between text-right text-[11px] leading-none text-muted-foreground" aria-hidden><span>{area ? `${max}%` : max}</span><span>0</span></div>
        <div className="relative h-44 flex-1 border-b border-white/15">
          {area && <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
            <polygon points={`${x(0)},100 ${line} ${x(points.length - 1)},100`} fill="var(--primary)" opacity="0.18" />
            <polyline points={line} fill="none" stroke="var(--primary)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>}
          {area && <span className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-card" style={{ left: `${x(active ?? points.length - 1)}%`, top: `${y(shown.value)}%` }} />}
          <div className="absolute inset-0 flex">
            {points.map((point, i) =>
              <button key={point.label} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} aria-label={`Week ending ${point.label}: ${point.text}`} className={`flex h-full flex-1 items-end justify-center px-px ${active === i ? 'bg-white/5' : ''}`}>
                {!area && <span className="w-full max-w-6 rounded-t bg-primary" style={{ height: `${(point.value / max) * 100}%` }} />}
              </button>)}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function InsightsView({ records, today }: { records: Records; today: string }) {
  const weeks = weeklyStats(records, today)
  if (!weeks.length) return <section className="panel py-16 text-center"><h2 className="font-serif text-2xl">Nothing to show yet</h2><p className="mt-2 text-sm text-muted-foreground">Mark your first prayer and your progress will show here.</p></section>

  return (
    <div className="flex flex-col gap-5">
      <section className="panel">
        <h2 className="font-serif text-2xl">Prayers each week</h2>
        <p className="mb-5 mt-1 text-sm text-muted-foreground">Percentage prayed</p>
        <Chart area max={100} points={weeks.map((w) => ({ label: formatShort(w.to), value: w.percent, text: `${w.percent}%` }))} />
      </section>
      <section className="panel">
        <h2 className="font-serif text-2xl">Tahajjud each week</h2>
        <p className="mb-5 mt-1 text-sm text-muted-foreground">Nights you prayed Tahajjud</p>
        <Chart max={7} points={weeks.map((w) => ({ label: formatShort(w.to), value: w.nights, text: `${w.nights} ${w.nights === 1 ? 'night' : 'nights'}` }))} />
      </section>
    </div>
  )
}

export function PrayerTable({ records, today }: { records: Records; today: string }) {
  return (
    <section className="panel overflow-x-auto">
      <h2 className="mb-4 font-serif text-2xl">Each prayer, last 30 days</h2>
      <table className="w-full min-w-96 text-left text-sm tabular-nums">
        <thead className="text-xs text-muted-foreground"><tr>{['Prayer', 'On time', 'Late', 'Missed', 'Not logged'].map((title) => <th key={title} className="pb-3 font-normal">{title}</th>)}</tr></thead>
        <tbody>{prayerBreakdown(records, today).map((row) =>
          <tr key={row.key} className="border-t border-white/8"><th className="py-3 font-serif text-base font-normal">{row.name}</th><td>{row.on_time}</td><td>{row.late}</td><td>{row.missed}</td><td className="text-muted-foreground">{row.pending}</td></tr>)}</tbody>
      </table>
    </section>
  )
}
