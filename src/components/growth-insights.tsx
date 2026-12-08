import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { Card, SectionTitle, styles } from '@/components/ui';
import { colors } from '@/constants/theme';
import type { MoodPoint } from '@/services/growth';
import { localDateKey, parseLocalDate } from '@/utils/date';

export function MoodChart({ values }: { values: MoodPoint[] }) {
  const points = values.map((point, i) => point.value === null ? null : { x: 18 + i * 42, y: 128 - (point.value - 1) * 24 });
  const line = points.map((point, i) => point ? `${i > 0 && points[i - 1] ? 'L' : 'M'}${point.x},${point.y}` : '').join(' ');
  const dayLabels = values.map(point => parseLocalDate(point.date).toLocaleDateString('en-US', { weekday: 'narrow' }));
  const accessibilityLabel = values.map(point => `${point.date}: ${point.value === null ? 'No entry' : `${point.label}, ${point.value} out of 5`}`).join(', ');
  const hasPoints = points.some(Boolean);
  return <Card>
    <SectionTitle title="Your emotional rhythm" note="Last 7 days" />
    <Text style={styles.body}>Every feeling belongs in your story.</Text>
    {!hasPoints ? <Text style={styles.body}>Save your first mood in Journal to begin your seven-day view.</Text> : null}
    <View accessibilityLabel={accessibilityLabel} style={s.chart}>
      <View style={s.yLabels}><Text style={styles.small}>Radiant</Text><Text style={styles.small}>Okay</Text><Text style={styles.small}>Low</Text></View>
      <View style={{ flex: 1 }}>
        <Svg width="100%" height={148} viewBox="0 0 288 148" preserveAspectRatio="none">
          {[32, 80, 128].map(y => <Line key={y} x1="0" x2="288" y1={y} y2={y} stroke={colors.border} strokeDasharray="3 5" />)}
          {hasPoints ? <Path d={line} fill="none" stroke={colors.purple} strokeWidth={2.5} strokeLinejoin="round" /> : null}
          {points.map((p, i) => p ? <Circle key={i} cx={p.x} cy={p.y} r={4} fill={colors.surface} stroke={colors.purple} strokeWidth={2} /> : null)}
        </Svg>
        <View style={s.dayLabels}>{dayLabels.map((day, i) => <Text key={i} style={styles.small}>{day}</Text>)}</View>
      </View>
    </View>
  </Card>;
}

export function ReflectionCalendar({ today, recordedDates, tarotDates, onSelectDate }: { today: string; recordedDates: Set<string>; tarotDates: Set<string>; onSelectDate: (date: string) => void }) {
  const [offset, setOffset] = useState(0);
  const current = parseLocalDate(today);
  const visible = new Date(current.getFullYear(), current.getMonth() + offset, 1, 12);
  const year = visible.getFullYear(); const month = visible.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((firstWeekday + days) / 7) * 7 }, (_, i) => i - firstWeekday + 1);
  return <Card>
    <SectionTitle title="Little moments, adding up" />
    <View style={styles.between}><Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => setOffset(value => value - 1)} style={s.monthButton}><Text style={styles.body}>‹</Text></Pressable><Text style={styles.body}>{visible.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text><Pressable accessibilityRole="button" accessibilityLabel="Next month" disabled={offset >= 0} accessibilityState={{ disabled: offset >= 0 }} onPress={() => setOffset(value => Math.min(0, value + 1))} style={s.monthButton}><Text style={[styles.body, offset >= 0 && { opacity: 0.3 }]}>›</Text></Pressable></View>
    <View style={styles.row}><View style={s.legendDot} /><Text style={styles.small}>Saved journal</Text><View style={[s.legendDot, { backgroundColor: colors.gold }]} /><Text style={styles.small}>Saved card</Text></View>
    <Text style={styles.small}>Tap a marked day to revisit your card and journal.</Text>
    <View style={s.calendar}>
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => <View key={`label-${i}`} style={s.cell}><Text style={styles.small}>{day}</Text></View>)}
      {cells.map((day, i) => {
        if (day < 1 || day > days) return <View key={i} style={s.cell} />;
        const date = localDateKey(new Date(year, month, day, 12));
        const recorded = recordedDates.has(date);
        const hasTarot = tarotDates.has(date);
        const canReview = date <= today && (recorded || hasTarot);
        const isToday = date === today;
        return <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${canReview ? 'Review ' : ''}${date}${recorded ? ', saved journal' : ''}${hasTarot ? ', saved card' : ''}${isToday ? ', today' : ''}`} disabled={!canReview} accessibilityState={{ disabled: !canReview }} onPress={() => onSelectDate(date)} style={s.cell}><View style={[s.date, recorded && s.recorded, isToday && s.today]}><Text style={[s.dateText, date > today && { color: '#B8B1C0' }, recorded && { color: colors.purple, fontWeight: '600' }]}>{day}</Text>{canReview ? <View style={[s.tinyDot, !recorded && { backgroundColor: colors.gold }]} /> : null}</View></Pressable>;
      })}
    </View>
  </Card>;
}

const s = StyleSheet.create({
  chart: { flexDirection: 'row', gap: 12 },
  monthButton: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  yLabels: { justifyContent: 'space-between', paddingTop: 20, paddingBottom: 27, width: 42 },
  dayLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 },
  calendar: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.285714%', minHeight: 43, justifyContent: 'center', alignItems: 'center' },
  date: { width: 34, height: 36, borderRadius: 13, alignItems: 'center', justifyContent: 'center', gap: 2 },
  recorded: { backgroundColor: colors.lavender },
  today: { borderWidth: 1, borderColor: colors.purple },
  dateText: { fontSize: 12, color: colors.text },
  legendDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#C4B4DB' },
  tinyDot: { height: 3, width: 3, borderRadius: 2, backgroundColor: colors.purple, position: 'absolute', bottom: 4 },
});
