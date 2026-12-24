import { useState } from 'react'
import { ChevronLeft, ChevronRight, Moon } from 'lucide-react'
import { addMonths, formatDay, formatMonth, monthGrid, monthStats, offeredCount, type Records } from '@/lib/salah'

export default function HistoryView({ records, today, onDay }: { records: Records; today: string; onDay: (day: string) => void }) {
  const thisMonth = today.slice(0, 7)
  const [month, setMonth] = useState(thisMonth)
  const stats = monthStats(records, month, today)

  return (
    <section className="glass-panel mx-auto max-w-2xl">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-serif text-2xl">{formatMonth(month)}</h2>
        <div className="flex gap-2">
          <button onClick={() => setMonth(addMonths(month, -1))} className="icon-button" aria-label="Previous month"><ChevronLeft size={17} /></button>
          <button onClick={() => setMonth(addMonths(month, 1))} disabled={month >= thisMonth} className="icon-button" aria-label="Next month"><ChevronRight size={17} /></button>
        </div>
      </div>
      <p className="mb-5 text-sm text-muted-foreground">{stats ? `${stats.percent}% of prayers offered, ${stats.nights} ${stats.nights === 1 ? 'night' : 'nights'} of Tahajjud` : 'Nothing logged this month.'}</p>
      <div className="grid grid-cols-7 gap-1.5">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name) => <span key={name} className="pb-1 text-center text-xs text-muted-foreground">{name}</span>)}
        {monthGrid(month).map((day, i) => {
          if (!day) return <span key={i} />
          const offered = offeredCount(records, day)
          const night = records.tahajjud[day]
          return (
            <button key={day} disabled={day > today} onClick={() => onDay(day)} aria-label={`${formatDay(day)}: ${offered} of 5 prayers${night ? ', Tahajjud' : ''}`} className={`history-day ${day === today ? 'ring-1 ring-primary' : ''}`}>
              <span className="text-xs">{Number(day.slice(8))}</span>
              <span className="text-[10px] text-muted-foreground">{offered > 0 && `${offered}/5`}</span>
              {night && <Moon size={10} className="absolute right-1.5 top-1.5 text-primary" />}
              <span className="absolute inset-x-1.5 bottom-1.5 h-1 overflow-hidden rounded-full bg-cell"><span className="block h-full bg-primary" style={{ width: `${offered * 20}%` }} /></span>
            </button>
          )
        })}
      </div>
      <p className="mt-5 text-xs text-muted-foreground">Choose a day to view or correct it. A moon marks a night of Tahajjud.</p>
    </section>
  )
}
