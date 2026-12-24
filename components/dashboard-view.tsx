'use client'

import { useEffect, useState } from 'react'
import { CalendarDays, Home, Moon, Settings, TrendingUp } from 'lucide-react'
import { DEFAULT_PREFS, dayKey, formatDay, parsePrefs, PREFS_KEY, type Prefs } from '@/lib/salah'
import { createClient } from '@/lib/supabase/client'
import { useNow, useRecords } from '@/lib/use-records'
import HistoryView from './history-view'
import InsightsView from './insights-view'
import SettingsView from './settings-view'
import TodayView from './today-view'

const TABS = [
  { key: 'today', label: 'Today', Icon: Home },
  { key: 'history', label: 'History', Icon: CalendarDays },
  { key: 'insights', label: 'Insights', Icon: TrendingUp },
  { key: 'settings', label: 'Settings', Icon: Settings },
] as const

export default function DashboardView({ userId, email, displayName }: { userId: string; email: string; displayName: string }) {
  // The browser's timezone and saved settings are unknown on the server, so nothing dated renders until mount.
  const [mounted, setMounted] = useState(false)
  const [db] = useState(createClient)
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('today')
  const [day, setDay] = useState<string | null>(null)
  const [name, setName] = useState(displayName)
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS)
  const now = useNow()
  const api = useRecords(db, userId)
  const { records, error, reload } = api
  const today = dayKey(now)

  useEffect(() => {
    setPrefs(parsePrefs(localStorage.getItem(PREFS_KEY)))
    setMounted(true)
  }, [])

  // Pick up prayers logged on the phone while this tab was in the background.
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') reload() }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [reload])

  const savePrefs = (next: Prefs) => {
    setPrefs(next)
    localStorage.setItem(PREFS_KEY, JSON.stringify(next))
  }
  const openDay = (next: string) => {
    setDay(next === today ? null : next)
    setTab('today')
  }
  const tabButton = (className: string, activeClass: string, withIcon: boolean) =>
    TABS.map(({ key, label, Icon }) => (
      <button key={key} onClick={() => setTab(key)} aria-current={tab === key ? 'page' : undefined} className={`${className} ${tab === key ? activeClass : ''}`}>
        {withIcon && <Icon size={17} />}<span>{label}</span>
      </button>
    ))

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="islamic-grid pointer-events-none fixed inset-0 opacity-40" />
      <div className="relative mx-auto flex min-h-screen max-w-[1400px]">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/8 bg-sidebar/60 px-5 py-7 lg:flex">
          <div className="mb-12 flex items-center gap-3 px-2"><span className="brand-mark"><Moon size={18} /></span><span className="font-mono text-sm tracking-[0.18em]">SIRAJ</span></div>
          <nav className="flex flex-col gap-2" aria-label="Main">{tabButton('nav-item', 'nav-item-active', true)}</nav>
          <p className="mt-auto px-2 text-xs leading-5 text-muted-foreground">Small, consistent deeds are beloved.</p>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-7 lg:px-10 lg:py-8">
          <header className="mb-6">
            <p className="eyebrow min-h-4">{mounted && formatDay(today)}</p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Peace be upon you{name && `, ${name}`}.</h1>
          </header>
          <nav className="mb-6 flex gap-1 border-b border-white/8 pb-3 lg:hidden" aria-label="Main">{tabButton('mobile-tab', 'mobile-tab-active', false)}</nav>

          {error && <div role="alert" className="notice-error mb-6 flex items-center justify-between gap-4"><span>{error}</span><button onClick={reload} className="shrink-0 underline underline-offset-4">Reload</button></div>}

          {mounted && tab === 'settings' && <SettingsView db={db} email={email} name={name} onName={setName} prefs={prefs} onPrefs={savePrefs} />}
          {mounted && tab !== 'settings' && !records && !error && <p role="status" className="py-20 text-center text-sm text-muted-foreground">Loading your record…</p>}
          {mounted && records && <>
            {tab === 'today' && <TodayView records={records} api={api} prefs={prefs} now={now} day={day ?? today} onDay={openDay} onSettings={() => setTab('settings')} />}
            {tab === 'history' && <HistoryView records={records} today={today} onDay={openDay} />}
            {tab === 'insights' && <InsightsView records={records} today={today} />}
          </>}
        </main>
      </div>
    </div>
  )
}
