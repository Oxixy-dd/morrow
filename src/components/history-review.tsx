import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { TarotCard } from '@/components/tarot-card';
import { MoodIcon } from '@/components/mood-icon';
import { TarotInspiration } from '@/components/tarot-inspiration';
import { Button, Card, styles } from '@/components/ui';
import { colors } from '@/constants/theme';
import { moods } from '@/data/journal';
import { reviewForDate } from '@/services/history';
import type { LocalData } from '@/types/models';
import { dateLabel } from '@/utils/date';

export function HistoryReview({ date, today, data, onClose, onEditJournal }: {
  date: string | null; today: string; data: LocalData; onClose: () => void; onEditJournal: (date: string) => void;
}) {
  const review = date ? reviewForDate(data, date, today) : null;
  if (!review) return null;
  const { tarot, journal } = review;
  const mood = moods.find(item => item.id === journal?.mood);
  return <Modal visible transparent animationType="fade" onRequestClose={onClose}>
    <View style={s.overlay}>
      <View accessibilityViewIsModal style={s.sheet}>
        <View style={s.heading}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>A moment to revisit</Text>
          <Text style={styles.body}>{dateLabel(review.date)} · {review.date.slice(0, 4)}</Text>
          <Button title="Close Review" secondary onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={s.content}>
          {tarot ? <>
            <View style={s.card}><TarotCard card={tarot} /></View>
            <Text style={styles.sectionTitle}>{tarot.cardName}</Text>
            <Text style={styles.body}>{tarot.orientation === 'upright' ? 'Upright' : 'Reversed'} · {tarot.category}</Text>
            <Text style={styles.small}>{tarot.keywords.join(' · ')}</Text>
            <Card><Text style={styles.eyebrow}>THEME</Text><Text style={styles.sectionTitle}>{tarot.theme}</Text><Text style={styles.body}>{tarot.meaning}</Text><Text style={styles.body}>{tarot.explanation}</Text></Card>
            <Card><Text style={styles.sectionTitle}>Daily Guidance</Text><Text style={styles.body}>{tarot.guidance}</Text><Text style={styles.eyebrow}>AFFIRMATION</Text><Text style={styles.body}>{tarot.affirmation}</Text></Card>
            <TarotInspiration card={tarot} />
          </> : <Card><Text style={styles.body}>No card was drawn for this day.</Text></Card>}
          <Card>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Your journal</Text>
            {journal ? <>
              <View style={styles.row}><MoodIcon mood={journal.mood} size={28} /><Text style={styles.body}>{mood?.label}</Text></View>
              <Text selectable style={styles.body}>{journal.text}</Text>
              {journal.reflections.map((item, index) => <View key={`${index}-${item.question}`} style={{ gap: 6 }}><Text style={styles.label}>{item.question}</Text><Text selectable style={styles.body}>{item.answer || 'No answer saved.'}</Text></View>)}
              <Button title="Edit This Journal" icon="edit" onPress={() => onEditJournal(review.date)} />
            </> : <Text style={styles.body}>No journal was saved for this day.</Text>}
          </Card>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#302B4277', justifyContent: 'center', padding: 18 },
  sheet: { width: '100%', maxWidth: 640, maxHeight: '92%', backgroundColor: colors.background, borderRadius: 24, overflow: 'hidden', alignSelf: 'center', flexShrink: 1 },
  heading: { padding: 20, gap: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  content: { padding: 20, gap: 18 },
  card: { alignItems: 'center', paddingVertical: 10 },
});
