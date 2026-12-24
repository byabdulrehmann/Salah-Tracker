import Feather from '@expo/vector-icons/Feather'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { addMonths, formatDay, formatMonth, monthGrid, monthStats, offeredCount, type Records } from '../../lib/salah'
import { Card, colors, IconButton, Muted, Text, Title } from './ui'

export default function History({ records, today, onDay }: { records: Records; today: string; onDay: (day: string) => void }) {
  const thisMonth = today.slice(0, 7)
  const [month, setMonth] = useState(thisMonth)
  const stats = monthStats(records, month, today)

  return (
    <Card>
      <View style={styles.header}>
        <Title style={styles.fill}>{formatMonth(month)}</Title>
        <IconButton label="Previous month" onPress={() => setMonth(addMonths(month, -1))}><Feather name="chevron-left" size={20} color={colors.text} /></IconButton>
        <IconButton label="Next month" disabled={month >= thisMonth} onPress={() => setMonth(addMonths(month, 1))}><Feather name="chevron-right" size={20} color={colors.text} /></IconButton>
      </View>
      <Muted>{stats ? `${stats.percent}% of prayers offered, ${stats.nights} ${stats.nights === 1 ? 'night' : 'nights'} of Tahajjud` : 'Nothing logged this month.'}</Muted>
      <View style={styles.grid}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((name, i) => <Muted key={i} style={styles.weekday}>{name}</Muted>)}
        {monthGrid(month).map((day, i) => {
          if (!day) return <View key={i} style={styles.slot} />
          const offered = offeredCount(records, day)
          const night = records.tahajjud[day]
          return (
            <View key={day} style={styles.slot}>
              <Pressable disabled={day > today} accessibilityRole="button" accessibilityLabel={`${formatDay(day)}: ${offered} of 5 prayers${night ? ', Tahajjud' : ''}`} onPress={() => onDay(day)} style={[styles.day, day === today && styles.today, day > today && styles.future]}>
                <Text style={styles.number}>{Number(day.slice(8))}</Text>
                {night ? <Feather name="moon" size={9} color={colors.mint} style={styles.moon} /> : null}
                <View style={styles.track}><View style={[styles.bar, { width: `${offered * 20}%` }]} /></View>
              </Pressable>
            </View>
          )
        })}
      </View>
      <Muted>Tap a day to view or correct it. A moon marks a night of Tahajjud.</Muted>
    </Card>
  )
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fill: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.28%', textAlign: 'center', paddingBottom: 6 },
  slot: { width: '14.28%', aspectRatio: 0.85, padding: 2 },
  day: { flex: 1, borderRadius: 9, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', paddingBottom: 6 },
  today: { borderColor: colors.mint },
  future: { opacity: 0.35 },
  number: { fontSize: 14 },
  moon: { position: 'absolute', top: 4, right: 4 },
  track: { position: 'absolute', left: 5, right: 5, bottom: 5, height: 4, borderRadius: 2, backgroundColor: colors.cell, overflow: 'hidden' },
  bar: { height: 4, backgroundColor: colors.mint },
})
