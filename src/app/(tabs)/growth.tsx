import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MoodChart, ReflectionCalendar } from '@/components/growth-insights';
import { HistoryReview } from '@/components/history-review';
import { Icon } from '@/components/icon';
import { TarotCard } from '@/components/tarot-card';
import { Button, Card, PageHeader, Screen, SectionTitle, styles } from '@/components/ui';
import { colors, serif } from '@/constants/theme';
import { growthInsights } from '@/services/growth';
import { useLocalData } from '@/state/local-data';
import { parseLocalDate } from '@/utils/date';

export default function GrowthScreen() {
  const { data, today } = useLocalData();
  const insights = growthInsights(data, today);
  const router = useRouter();
  const [reviewDate, setReviewDate] = useState<string | null>(null);
  return <Screen>
    <PageHeader eyebrow="GROW AT YOUR OWN PACE" title="Personal Growth" subtitle="Small rituals. Meaningful changes." icon="growth" />
    <View style={s.sample}><View style={s.sampleDot} /><Text style={styles.small}>Your journey, one saved moment at a time.</Text></View>
    <View style={s.stats}>
      <Card style={s.stat}><Icon name="sparkle" color={colors.gold} /><Text style={s.number}>{insights.streak} <Text style={s.unit}>{insights.streak === 1 ? 'day' : 'days'}</Text></Text><Text style={styles.body}>Current streak</Text></Card>
      <Card style={[s.stat, { backgroundColor: colors.blue }]}><Icon name="journal" /><Text style={s.number}>{insights.journalCount}</Text><Text style={styles.body}>{insights.journalCount === 1 ? 'Journal entry' : 'Journal entries'}</Text></Card>
    </View>
    {insights.journalCount === 0 ? <Card><Text style={styles.sectionTitle}>Your story starts here.</Text><Text style={styles.body}>Save a mood and a few words in Journal. Your own patterns will begin to appear here.</Text><Button title="Write Your First Entry" icon="journal" onPress={() => router.push('/journal')} /></Card> : null}
    <MoodChart values={insights.points} />
    <ReflectionCalendar today={today} recordedDates={insights.recordedDates} tarotDates={new Set(insights.tarots.map(card => card.date))} onSelectDate={setReviewDate} />
    <View style={{ gap: 18 }}>
      <SectionTitle title="Cards along the way" note="Your recent draws" />
      {insights.tarots.length ? <><Text style={styles.small}>Tap a card to read its saved guidance and journal.</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.history}>{insights.tarots.map(card => <Pressable key={card.date} accessibilityRole="button" accessibilityLabel={`Review ${card.cardName} from ${card.date}`} onPress={() => setReviewDate(card.date)} style={s.historyItem}><TarotCard card={card} small /><Text numberOfLines={2} style={s.cardName}>{card.cardName}</Text><Text style={styles.small}>{card.orientation}</Text><Text style={styles.small}>{parseLocalDate(card.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text></Pressable>)}</ScrollView></> : <Card><Text style={styles.body}>Your saved cards will gather here after your first daily draw.</Text><Button title="Find Today’s Card" secondary icon="sparkle" onPress={() => router.push('/')} /></Card>}
    </View>
    <Card style={s.summary}>
      <View style={styles.row}><Icon name="growth" color={colors.gold} size={20} /><Text style={styles.eyebrow}>YOUR WEEKLY REFLECTION</Text></View>
      <Text style={s.summaryTitle}>{insights.summary ? 'A look at your week.' : 'A little more of your story to come.'}</Text>
      <Text style={styles.small}>{insights.range}</Text>
      <Text style={styles.body}>{insights.summary ?? 'Save your first journal entry to begin a weekly reflection based on your own check-ins.'}</Text>
      {insights.summary ? <><View style={s.divider} /><Text style={s.intention}>{insights.trend}</Text></> : null}
    </Card>
    <HistoryReview date={reviewDate} today={today} data={data} onClose={() => setReviewDate(null)} onEditJournal={date => { setReviewDate(null); router.push({ pathname: '/journal', params: { date } }); }} />
  </Screen>;
}

const s = StyleSheet.create({
  sample: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -9 },
  sampleDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.gold },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, gap: 9, backgroundColor: '#F0EAF6', padding: 19 },
  number: { fontFamily: serif, color: colors.text, fontSize: 36 },
  unit: { fontSize: 17 },
  history: { flexDirection: 'row', gap: 16, paddingVertical: 8, paddingHorizontal: 4 },
  historyItem: { width: 100, alignItems: 'center', gap: 8 },
  cardName: { fontFamily: serif, fontSize: 15, color: colors.text, marginTop: 4, textAlign: 'center' },
  summary: { backgroundColor: '#F1EEE5', borderColor: '#E8E0D0' },
  summaryTitle: { fontFamily: serif, fontSize: 25, lineHeight: 33, color: colors.text },
  divider: { height: 1, backgroundColor: '#E1D8C8' },
  intention: { fontSize: 14, lineHeight: 22, color: colors.text },
});
