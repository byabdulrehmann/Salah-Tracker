import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Polygon, Polyline } from 'react-native-svg'
import { formatShort, prayerBreakdown, weeklyStats, type Records } from '../../lib/salah'
import { Card, colors, Muted, Text, Title } from './ui'

type Point = { label: string; value: number; text: string }

function Chart({ points, max, area }: { points: Point[]; max: number; area?: boolean }) {
  const [active, setActive] = useState(-1)
  const [width, setWidth] = useState(0)
  const index = active < 0 ? points.length - 1 : active
  const x = (i: number) => ((i + 0.5) / points.length) * width
  const y = (value: number) => HEIGHT - (value / max) * HEIGHT
  const line = points.map(({ value }, i) => `${x(i)},${y(value)}`).join(' ')

  return (
    <View style={styles.chart}>
      <Text accessibilityLiveRegion="polite"><Text style={styles.value}>{points[index].text}</Text>  <Muted>week ending {points[index].label}</Muted></Text>
      <View style={styles.row}>
        <View style={styles.axis}><Muted style={styles.small}>{area ? `${max}%` : max}</Muted><Muted style={styles.small}>0</Muted></View>
        <View style={styles.plot} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          {area && width > 0 ? (
            <Svg width={width} height={HEIGHT} style={StyleSheet.absoluteFill}>
              <Polygon points={`${x(0)},${HEIGHT} ${line} ${x(points.length - 1)},${HEIGHT}`} fill={colors.mint} opacity={0.18} />
              <Polyline points={line} fill="none" stroke={colors.mint} strokeWidth={2} strokeLinejoin="round" />
            </Svg>
          ) : null}
          {area && width > 0 ? <View style={[styles.dot, { left: x(index) - 5, top: y(points[index].value) - 5 }]} /> : null}
          <View style={styles.columns}>
            {points.map((point, i) => (
              <Pressable key={point.label} accessibilityRole="button" accessibilityLabel={`Week ending ${point.label}: ${point.text}`} onPress={() => setActive(i)} style={[styles.column, active === i && styles.active]}>
                {area ? null : <View style={[styles.bar, { height: (point.value / max) * HEIGHT }]} />}
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </View>
  )
}

export default function Insights({ records, today }: { records: Records; today: string }) {
  const weeks = weeklyStats(records, today)
  if (!weeks.length) return <Card><Title>Nothing to show yet</Title><Muted>Log your first prayer and your patterns will appear here.</Muted></Card>

  return (
    <>
      <Card>
        <View><Title>Consistency over time</Title><Muted>Prayers offered each week</Muted></View>
        <Chart area max={100} points={weeks.map((w) => ({ label: formatShort(w.to), value: w.percent, text: `${w.percent}%` }))} />
      </Card>
      <Card>
        <View><Title>Tahajjud frequency</Title><Muted>Nights prayed each week</Muted></View>
        <Chart max={7} points={weeks.map((w) => ({ label: formatShort(w.to), value: w.nights, text: `${w.nights} ${w.nights === 1 ? 'night' : 'nights'}` }))} />
      </Card>
      <Card>
        <Title>Each prayer, last 30 days</Title>
        <View style={styles.row}>{['', 'On time', 'Late', 'Missed', 'Not logged'].map((title, i) => <Muted key={title} style={[styles.small, i ? styles.number : styles.name]}>{title}</Muted>)}</View>
        {prayerBreakdown(records, today).map((row) => (
          <View key={row.key} style={styles.row}>
            <Text style={styles.name}>{row.name}</Text>
            {[row.on_time, row.late, row.missed, row.pending].map((count, i) => <Text key={i} style={styles.number}>{count}</Text>)}
          </View>
        ))}
      </Card>
    </>
  )
}

const HEIGHT = 150
const styles = StyleSheet.create({
  chart: { gap: 14 },
  value: { fontFamily: 'Lora', fontSize: 24 },
  row: { flexDirection: 'row', gap: 8 },
  axis: { height: HEIGHT, justifyContent: 'space-between', alignItems: 'flex-end' },
  small: { fontSize: 11, lineHeight: 14 },
  plot: { flex: 1, height: HEIGHT, borderBottomWidth: 1, borderBottomColor: colors.muted },
  columns: { flex: 1, flexDirection: 'row' },
  column: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 1 },
  active: { backgroundColor: 'rgba(255,255,255,0.05)' },
  bar: { width: '100%', maxWidth: 22, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: colors.mint },
  dot: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: colors.mint },
  name: { width: 68 },
  number: { flex: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
})
