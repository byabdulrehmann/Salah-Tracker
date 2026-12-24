'use client'

import { useEffect, useState } from 'react'
import { Home, Moon, Settings, TrendingUp } from 'lucide-react'
import { DEFAULT_PREFS, dayKey, formatDay, greeting, parsePrefs, PREFS_KEY, type Prefs } from '@/lib/salah'
import { createClient } from '@/lib/supabase/client'
import { useNow, useRecords } from '@/lib/use-records'
import HistoryView from './history-view'
import InsightsView, { PrayerTable } from './insights-view'
import SettingsView from './settings-view'
import TodayView from './today-view'

const TABS = [
  { key: 'home', label: 'Home', Icon: Home },
  { key: 'progress', label: 'Progress', Icon: TrendingUp },
  { key: 'settings', label: 'Settings', Icon: Settings },
] as const

export default function DashboardView({ userId, email, displayName }: { userId: string; email: string; displayName: string }) {
  // The browser's timezone and saved settings are unknown on the server, so nothing dated renders until mount.
  const [mounted, setMounted] = useState(false)
  const [db] = useState(createClient)
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('home')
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
    setTab('home')
  }
  const tabButtons = (className: string) =>
    TABS.map(({ key, label, Icon }) => (
      <button key={key} onClick={() => { setTab(key); scrollTo(0, 0) }} aria-current={tab === key ? 'page' : undefined} className={className}>
        {className === 'bottom-tab' && <Icon size={21} />}{label}
      </button>
    ))

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground sm:pb-12">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3"><span className="brand-mark"><Moon size={18} /></span><span className="font-serif text-xl">Siraj</span></div>
        <nav className="hidden gap-1 sm:flex" aria-label="Main">{tabButtons('nav-item')}</nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 pt-3 sm:px-8 sm:pt-8">
        <div className="mb-7">
          <h1 className="font-serif text-3xl leading-tight sm:text-5xl">{tab === 'home' ? greeting(name) : TABS.find(({ key }) => key === tab)!.label}</h1>
          <p className="mt-2 min-h-6 text-muted-foreground">{mounted && formatDay(today)}</p>
        </div>

        {error && <div role="alert" className="notice-error mb-6 flex items-center justify-between gap-4"><span>{error}</span><button onClick={reload} className="shrink-0 underline underline-offset-4">Reload</button></div>}

        {mounted && tab === 'settings' && <SettingsView db={db} email={email} name={name} onName={setName} prefs={prefs} onPrefs={savePrefs} />}
        {mounted && tab !== 'settings' && !records && !error && <p role="status" className="py-20 text-center text-sm text-muted-foreground">Loading your prayers…</p>}
        {mounted && records && <>
          {tab === 'home' && <TodayView key={day ?? today} records={records} api={api} prefs={prefs} onPrefs={savePrefs} now={now} day={day ?? today} onDay={openDay} onSettings={() => setTab('settings')} />}
          {tab === 'progress' && <div className="grid gap-5 lg:grid-cols-2"><div className="flex min-w-0 flex-col gap-5"><HistoryView records={records} today={today} onDay={openDay} /><PrayerTable records={records} today={today} /></div><InsightsView records={records} today={today} /></div>}
        </>}
      </main>

      <nav className="fixed inset-x-0 bottom-0 flex border-t border-white/8 bg-sidebar pb-[env(safe-area-inset-bottom)] sm:hidden" aria-label="Main">{tabButtons('bottom-tab')}</nav>
    </div>
  )
}
