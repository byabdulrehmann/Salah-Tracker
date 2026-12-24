import AsyncStorage from '@react-native-async-storage/async-storage'
import Feather from '@expo/vector-icons/Feather'
import { Lora_400Regular } from '@expo-google-fonts/lora/400Regular'
import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular'
import { Geist_600SemiBold } from '@expo-google-fonts/geist/600SemiBold'
import type { Session } from '@supabase/supabase-js'
import { useFonts } from 'expo-font'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { ActivityIndicator, AppState, BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { DEFAULT_PREFS, dayKey, formatDay, greeting, parsePrefs, PREFS_KEY, type Prefs } from '../lib/salah'
import { useNow, useRecords } from '../lib/use-records'
import Auth from './src/auth'
import { db } from './src/db'
import History from './src/history'
import Insights from './src/insights'
import { scheduleReminders } from './src/reminders'
import Settings from './src/settings'
import Today from './src/today'
import { Button, Card, colors, Muted, Text, Title } from './src/ui'

const TABS = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'progress', label: 'Progress', icon: 'trending-up' },
  { key: 'settings', label: 'Settings', icon: 'settings' },
] as const

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Lora: Lora_400Regular, Geist: Geist_400Regular, GeistSemiBold: Geist_600SemiBold })
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_event, next) => setSession(next))
    const app = AppState.addEventListener('change', (state) => state === 'active' ? db.auth.startAutoRefresh() : db.auth.stopAutoRefresh())
    return () => { data.subscription.unsubscribe(); app.remove() }
  }, [])

  const ready = (fontsLoaded || fontError) && session !== undefined
  return (
    <SafeAreaProvider style={styles.app}>
      <StatusBar style="light" />
      {!ready ? <Splash /> : session ? <Main key={session.user.id} session={session} /> : <Auth />}
    </SafeAreaProvider>
  )
}

function Splash() {
  return (
    <View style={styles.splash}>
      <View style={styles.mark}><Feather name="moon" size={44} color={colors.mint} /></View>
      <Title style={styles.word}>Siraj</Title>
    </View>
  )
}

function Main({ session }: { session: Session }) {
  const insets = useSafeAreaInsets()
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('home')
  const [day, setDay] = useState<string | null>(null)
  const [prefs, setPrefs] = useState<Prefs | null>(null)
  const now = useNow()
  const api = useRecords(db, session.user.id)
  const { records, error, reload } = api
  const today = dayKey(now)
  const name = String(session.user.user_metadata.display_name ?? '')

  useEffect(() => {
    AsyncStorage.getItem(PREFS_KEY).then(parsePrefs, () => DEFAULT_PREFS).then(setPrefs)
  }, [])

  // Renewed whenever the settings change and each time the app is opened.
  useEffect(() => {
    if (!prefs) return
    const renew = () => scheduleReminders(prefs).catch((reason) => console.warn('Reminders were not scheduled', reason))
    renew()
    const app = AppState.addEventListener('change', (state) => { if (state === 'active') { renew(); reload() } })
    return () => app.remove()
  }, [prefs, reload])

  // Android's back button returns to Home before it leaves the app.
  useEffect(() => {
    if (tab === 'home') return
    const back = BackHandler.addEventListener('hardwareBackPress', () => { setTab('home'); return true })
    return () => back.remove()
  }, [tab])

  const savePrefs = (next: Prefs) => {
    setPrefs(next)
    AsyncStorage.setItem(PREFS_KEY, JSON.stringify(next)).catch((reason) => console.warn('Settings were not saved', reason))
  }
  const openDay = (next: string) => {
    setDay(next === today ? null : next)
    setTab('home')
  }

  return (
    <View style={styles.app}>
      <ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, { paddingTop: insets.top + 20 }]}>
        <View>
          <Title style={styles.greeting}>{tab === 'home' ? greeting(name) : TABS.find(({ key }) => key === tab)!.label}</Title>
          <Muted>{formatDay(today)}</Muted>
        </View>
        {error ? <Card><Text accessibilityLiveRegion="assertive" style={styles.error}>{error}</Text><Button plain label="Reload" onPress={reload} /></Card> : null}
        {tab === 'settings'
          ? prefs ? <Settings email={session.user.email ?? ''} name={name} prefs={prefs} onPrefs={savePrefs} /> : null
          : records && prefs ? (
            tab === 'home' ? <Today key={day ?? today} records={records} api={api} prefs={prefs} onPrefs={savePrefs} now={now} day={day ?? today} onDay={openDay} onSettings={() => setTab('settings')} />
              : <><History records={records} today={today} onDay={openDay} /><Insights records={records} today={today} /></>
          ) : error ? null : <ActivityIndicator color={colors.mint} style={styles.loading} />}
      </ScrollView>
      <View accessibilityRole="tablist" style={[styles.tabs, { paddingBottom: insets.bottom + 6 }]}>
        {TABS.map(({ key, label, icon }) => (
          <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: tab === key }} onPress={() => setTab(key)} style={styles.tab}>
            <Feather name={icon} size={21} color={tab === key ? colors.mint : colors.muted} />
            <Text style={[styles.tabText, { color: tab === key ? colors.mint : colors.muted }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.background },
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  mark: { width: 104, height: 104, borderRadius: 52, backgroundColor: colors.cell, alignItems: 'center', justifyContent: 'center' },
  word: { fontSize: 34 },
  page: { gap: 14, paddingHorizontal: 16, paddingBottom: 28, width: '100%', maxWidth: 640, alignSelf: 'center' },
  greeting: { fontSize: 30, lineHeight: 38, marginBottom: 4 },
  error: { color: colors.red },
  loading: { marginTop: 80 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.deep, paddingTop: 6 },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabText: { fontSize: 12 },
})
