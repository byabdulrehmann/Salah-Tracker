import Feather from '@expo/vector-icons/Feather'
import { useState } from 'react'
import { Pressable, StyleSheet, Switch, View } from 'react-native'
import { addDays, dayKey, formatDay, formatTime, monthStats, offeredCount, PRAYERS, prayerTimes, STATUS_LABEL, streak, timeUntil, toDate, upcomingPrayers, weekOf, type PrayerKey, type Prefs, type Records, type Status } from '../../lib/salah'
import type { RecordsApi } from '../../lib/use-records'
import { locate } from './locate'
import { Button, Card, colors, IconButton, Muted, STATUS_STYLE, Text, Title } from './ui'

const CHOICES = ['on_time', 'late', 'missed'] as const
const STATUS_TEXT = { on_time: colors.onMint, late: colors.text, missed: colors.red, pending: colors.mint }

type Props = { records: Records; api: RecordsApi; prefs: Prefs; onPrefs: (prefs: Prefs) => void; now: Date; day: string; onDay: (day: string) => void; onSettings: () => void }

export default function Today({ records, api, prefs, onPrefs, now, day, onDay, onSettings }: Props) {
  const [open, setOpen] = useState<PrayerKey | null>(null)
  const [locating, setLocating] = useState<'idle' | 'busy' | 'failed'>('idle')
  const today = dayKey(now)
  const times = prayerTimes(prefs, day)
  const next = upcomingPrayers(prefs, now, 2)[0]
  const month = monthStats(records, today.slice(0, 7), today)
  const week = weekOf(day)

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
    <>
      <Card style={styles.hero}>
        {next ? (
          <View>
            <Muted>Next prayer</Muted>
            <Title style={styles.next}>{next.name}</Title>
            <Text style={styles.when}>{formatTime(next.time)}  <Text style={[styles.when, styles.link]}>in {timeUntil(next.time, now)}</Text></Text>
          </View>
        ) : (
          <>
            <Title>See your prayer times</Title>
            <Muted accessibilityLiveRegion="polite">{locating === 'failed' ? 'We could not get your location. You can set it in Settings.' : 'We use your location to work them out. It stays on this phone.'}</Muted>
            <Button label={locating === 'busy' ? 'Finding you…' : locating === 'failed' ? 'Open Settings' : 'Use my location'} disabled={locating === 'busy'} onPress={locating === 'failed' ? onSettings : showTimes} />
          </>
        )}
        <View style={styles.progress}>
          <Text>{offeredCount(records, today)} of 5 <Muted>prayed today</Muted></Text>
          <View style={styles.segments}>{PRAYERS.map(({ key }) => <View key={key} style={[styles.segment, STATUS_STYLE[records.prayers[today]?.[key] ?? 'pending']]} />)}</View>
        </View>
      </Card>

      <Card>
        <View style={styles.between}>
          <Title style={styles.shrink}>{day === today ? 'Today' : formatDay(day)}</Title>
          <View style={styles.row}>
            <IconButton label="Previous day" onPress={() => onDay(addDays(day, -1))}><Feather name="chevron-left" size={20} color={colors.text} /></IconButton>
            <IconButton label="Next day" disabled={day >= today} onPress={() => onDay(addDays(day, 1))}><Feather name="chevron-right" size={20} color={colors.text} /></IconButton>
          </View>
        </View>
        {day === today ? null : <Text accessibilityRole="button" onPress={() => onDay(today)} style={styles.link}>Back to today</Text>}
        {PRAYERS.map(({ key, name }) => {
          const status = records.prayers[day]?.[key] ?? 'pending'
          const logged = status !== 'pending'
          const choose = (choice: Status) => { api.setPrayer(day, key, choice); setOpen(null) }
          const toggle = () => setOpen(open === key ? null : key)
          return (
            <View key={key} style={styles.prayer}>
              <View style={styles.prayerRow}>
                <View style={styles.fill}><Text style={styles.name}>{name}</Text>{times ? <Muted style={styles.time}>{formatTime(times[key])}</Muted> : null}</View>
                <Pressable accessibilityRole="button" accessibilityLabel={logged ? `${name}: ${STATUS_LABEL[status]}. Change` : `Mark ${name} as prayed`} onPress={logged ? toggle : () => choose('on_time')}
                  style={({ pressed }) => [styles.mark, logged && styles.marked, logged && STATUS_STYLE[status], pressed && styles.pressed]}>
                  {status === 'on_time' || status === 'late' ? <Feather name="check" size={16} color={STATUS_TEXT[status]} /> : null}
                  <Text style={[styles.markText, { color: STATUS_TEXT[status] }]}>{logged ? STATUS_LABEL[status] : 'Mark prayed'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`More options for ${name}`} accessibilityState={{ expanded: open === key }} onPress={toggle} style={styles.more}><Feather name={open === key ? 'chevron-up' : 'chevron-down'} size={20} color={colors.muted} /></Pressable>
              </View>
              {open === key ? (
                <View style={styles.row}>
                  {CHOICES.map((choice) => (
                    <Pressable key={choice} accessibilityRole="button" accessibilityLabel={`${name}, ${STATUS_LABEL[choice]}`} accessibilityState={{ selected: status === choice }} onPress={() => choose(choice)} style={[styles.choice, status === choice && styles.marked, status === choice && STATUS_STYLE[choice]]}>
                      <Text style={[styles.choiceText, status === choice && { color: STATUS_TEXT[choice] }]}>{STATUS_LABEL[choice]}</Text>
                    </Pressable>
                  ))}
                  {logged ? <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${name}`} onPress={() => choose('pending')} style={styles.choice}><Text style={styles.choiceText}>Clear</Text></Pressable> : null}
                </View>
              ) : null}
            </View>
          )
        })}
        <View style={[styles.prayer, styles.between, styles.prayerRow]}>
          <View style={styles.fill}><Text style={styles.name}>Tahajjud</Text><Muted>Optional night prayer</Muted></View>
          <Switch accessibilityLabel="Tahajjud" value={Boolean(records.tahajjud[day])} onValueChange={(done) => api.setTahajjud(day, done)} trackColor={{ true: colors.mint, false: colors.cell }} thumbColor="#fff" />
        </View>
      </Card>

      <Card style={styles.stats}>
        {([['Day streak', streak(records, today)], ['This month', month ? `${month.percent}%` : '0%'], ['Tahajjud nights', month?.nights ?? 0]] as const).map(([label, value]) => (
          <View key={label} style={styles.stat}><Text style={styles.figure}>{value}</Text><Muted style={styles.small}>{label}</Muted></View>
        ))}
      </Card>

      <Card>
        <Title>{week.includes(today) ? 'This week' : 'That week'}</Title>
        <View style={styles.week}>
          <View style={styles.weekName} />
          {week.map((d) => <Muted key={d} style={[styles.weekday, d === day && styles.link]}>{toDate(d).toLocaleDateString('en-GB', { weekday: 'narrow' })}</Muted>)}
        </View>
        {PRAYERS.map(({ key, name }) => (
          <View key={key} style={styles.week}>
            <Muted style={styles.weekName}>{name}</Muted>
            {week.map((d) => {
              const status = records.prayers[d]?.[key] ?? 'pending'
              return <Pressable key={d} disabled={d > today} accessibilityRole="button" accessibilityLabel={`${name}, ${formatDay(d)}: ${STATUS_LABEL[status]}`} onPress={() => onDay(d)} style={[styles.cell, STATUS_STYLE[status], d > today && styles.future]} />
            })}
          </View>
        ))}
        <View style={styles.legend}>
          {[...CHOICES, 'pending' as const].map((status) => <View key={status} style={styles.legendItem}><View style={[styles.swatch, STATUS_STYLE[status]]} /><Muted style={styles.small}>{STATUS_LABEL[status]}</Muted></View>)}
        </View>
      </Card>
    </>
  )
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.deep, borderColor: colors.cell, padding: 22, gap: 14 },
  next: { fontSize: 42, lineHeight: 52 },
  when: { fontSize: 18, fontVariant: ['tabular-nums'] },
  progress: { gap: 10, paddingTop: 8 },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 9, borderRadius: 5 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', gap: 8 },
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  link: { color: colors.mint },
  prayer: { gap: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  prayerRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  name: { fontSize: 18 },
  time: { fontVariant: ['tabular-nums'] },
  mark: { minWidth: 112, minHeight: 46, paddingHorizontal: 14, flexDirection: 'row', gap: 6, borderRadius: 13, borderCurve: 'continuous', borderWidth: 1, borderColor: colors.late, alignItems: 'center', justifyContent: 'center' },
  marked: { borderColor: 'transparent' },
  markText: { fontWeight: '600' },
  pressed: { opacity: 0.6 },
  more: { width: 44, height: 46, alignItems: 'center', justifyContent: 'center', marginRight: -10 },
  choice: { flex: 1, minHeight: 46, borderRadius: 11, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  choiceText: { fontSize: 14, color: colors.muted },
  stats: { flexDirection: 'row' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  figure: { fontSize: 24, fontWeight: '600', fontVariant: ['tabular-nums'] },
  week: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  weekName: { width: 62 },
  weekday: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, height: 32, borderRadius: 7 },
  future: { opacity: 0.35 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 12, height: 12, borderRadius: 3 },
  small: { fontSize: 12 },
})
