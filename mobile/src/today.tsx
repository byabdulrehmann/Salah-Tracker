import Feather from '@expo/vector-icons/Feather'
import { useState } from 'react'
import { Pressable, StyleSheet, Switch, View } from 'react-native'
import { forecast } from '../../lib/ml/consistency'
import { addDays, dayKey, formatDay, formatTime, monthStats, offeredCount, PRAYERS, prayerTimes, STATUS_LABEL, streak, tahajjudStreak, toDate, upcomingPrayers, weekOf, type Prefs, type Records } from '../../lib/salah'
import type { RecordsApi } from '../../lib/use-records'
import { Card, colors, IconButton, Muted, STATUS_STYLE, Text, Title } from './ui'

const CHOICES = ['on_time', 'late', 'missed'] as const

type Props = { records: Records; api: RecordsApi; prefs: Prefs; now: Date; day: string; onDay: (day: string) => void; onSettings: () => void }

export default function Today({ records, api, prefs, now, day, onDay, onSettings }: Props) {
  const [lateNight, setLateNight] = useState(false)
  const today = dayKey(now)
  const times = prayerTimes(prefs, day)
  const next = upcomingPrayers(prefs, now, 2)[0]
  const offered = offeredCount(records, day)
  const month = monthStats(records, today.slice(0, 7), today)
  const week = weekOf(day)
  const nights = week.filter((d) => records.tahajjud[d]).length
  const outlook = forecast({
    weekday: toDate(addDays(today, 1)).getDay(),
    priorTahajjud: Boolean(records.tahajjud[today]),
    lateNightActivity: lateNight,
    streak7: Math.min(7, tahajjudStreak(records, today)),
  })

  return (
    <>
      <Card style={styles.deep}>
        <View style={styles.between}>
          <View><Text style={styles.big}>{offered} of 5</Text><Muted>prayers {day === today ? 'today' : 'that day'}</Muted></View>
          <View style={styles.right}><Text style={styles.big}>{streak(records, today)}</Text><Muted>day streak</Muted></View>
        </View>
        <View style={styles.track}><View style={[styles.bar, { width: `${offered * 20}%` }]} /></View>
        {next
          ? <Text>{next.name} at {formatTime(next.time)}</Text>
          : <Text accessibilityRole="button" onPress={onSettings} style={styles.link}>Set your location for prayer times</Text>}
        {month ? <Muted>This month: {month.percent}% offered, {month.nights} {month.nights === 1 ? 'night' : 'nights'} of Tahajjud</Muted> : null}
      </Card>

      <Card>
        <View style={styles.between}>
          <Title style={styles.shrink}>{day === today ? 'Daily salah' : formatDay(day)}</Title>
          <View style={styles.row}>
            <IconButton label="Previous day" onPress={() => onDay(addDays(day, -1))}><Feather name="chevron-left" size={20} color={colors.text} /></IconButton>
            <IconButton label="Next day" disabled={day >= today} onPress={() => onDay(addDays(day, 1))}><Feather name="chevron-right" size={20} color={colors.text} /></IconButton>
          </View>
        </View>
        {PRAYERS.map(({ key, name, arabic }) => {
          const status = records.prayers[day]?.[key] ?? 'pending'
          return (
            <View key={key} style={styles.prayer}>
              <View style={styles.between}>
                <Text style={styles.name}>{name}  <Muted>{arabic}</Muted></Text>
                {times ? <Muted style={styles.time}>{formatTime(times[key])}</Muted> : null}
              </View>
              <View style={styles.row}>
                {CHOICES.map((choice) => {
                  const selected = status === choice
                  return (
                    <Pressable key={choice} accessibilityRole="button" accessibilityLabel={`${name}, ${STATUS_LABEL[choice]}`} accessibilityState={{ selected }}
                      onPress={() => api.setPrayer(day, key, selected ? 'pending' : choice)} style={[styles.choice, selected && styles.chosen, selected && STATUS_STYLE[choice]]}>
                      <Text style={[styles.choiceText, selected && { color: choice === 'on_time' ? colors.onMint : choice === 'missed' ? colors.red : colors.text }]}>{STATUS_LABEL[choice]}</Text>
                    </Pressable>
                  )
                })}
              </View>
            </View>
          )
        })}
      </Card>

      <Card style={[styles.between, styles.deep]}>
        <View><Title>Tahajjud</Title><Muted>{nights} {nights === 1 ? 'night' : 'nights'} {day === today ? 'this' : 'that'} week</Muted></View>
        <Switch accessibilityLabel="Tahajjud" value={Boolean(records.tahajjud[day])} onValueChange={(done) => api.setTahajjud(day, done)} trackColor={{ true: colors.mint, false: colors.cell }} thumbColor="#fff" />
      </Card>

      <Card>
        <Title>Week</Title>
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

      <Card>
        <Title>Tahajjud outlook</Title>
        <Text><Text style={styles.big}>{Math.round(outlook.probability * 100)}%</Text>  chance of missing tomorrow night</Text>
        <Muted>{outlook.intervention}</Muted>
        <View style={styles.between}>
          <Text style={styles.shrink}>I will be up late tonight</Text>
          <Switch accessibilityLabel="I will be up late tonight" value={lateNight} onValueChange={setLateNight} trackColor={{ true: colors.mint, false: colors.cell }} thumbColor="#fff" />
        </View>
      </Card>
    </>
  )
}

const styles = StyleSheet.create({
  deep: { backgroundColor: colors.deep, borderColor: colors.cell },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  right: { alignItems: 'flex-end' },
  row: { flexDirection: 'row', gap: 8 },
  shrink: { flexShrink: 1 },
  big: { fontFamily: 'Lora', fontSize: 30 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.cell, overflow: 'hidden' },
  bar: { height: 6, backgroundColor: colors.mint },
  link: { color: colors.mint },
  prayer: { gap: 10, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border },
  name: { fontFamily: 'Lora', fontSize: 18 },
  time: { fontVariant: ['tabular-nums'] },
  choice: { flex: 1, minHeight: 44, borderRadius: 11, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  chosen: { borderColor: 'transparent' },
  choiceText: { fontSize: 14, color: colors.muted },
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
