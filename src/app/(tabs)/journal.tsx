import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { HealingAudio } from '@/components/audio-player';
import { MoodIcon } from '@/components/mood-icon';
import { Button, Card, PageHeader, Screen, SectionTitle, styles } from '@/components/ui';
import { colors, serif } from '@/constants/theme';
import { moods, reflectionPrompts } from '@/data/journal';
import { historyDates } from '@/services/history';
import { localStore } from '@/services/storage';
import { useLocalData } from '@/state/local-data';
import type { MoodId } from '@/types/models';
import { dateLabel, isLocalDate } from '@/utils/date';

export default function JournalScreen() {
  const { date } = useLocalSearchParams<{ date?: string | string[] }>();
  const { data, today } = useLocalData();
  const requested = typeof date === 'string' && isLocalDate(date) && date <= today && data.journals[date] ? date : undefined;
  return <JournalPage key={requested ?? 'today'} initialDate={requested ?? today} />;
}

function JournalPage({ initialDate }: { initialDate: string }) {
  const { data, today } = useLocalData();
  // Keep an open draft attached to its original local day across midnight.
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [showHistory, setShowHistory] = useState(false);
  const [historyLimit, setHistoryLimit] = useState(10);
  const dates = historyDates(data, today).filter(date => data.journals[date]);
  return <Screen>
    <PageHeader eyebrow="A MOMENT FOR YOU" title="Let it all settle." subtitle={`${dateLabel(selectedDate)} · ${selectedDate.slice(0, 4)}`} icon="moon" />
    {selectedDate !== today ? <Button title="Back to Today" secondary onPress={() => setSelectedDate(today)} /> : null}
    <Button title={showHistory ? 'Hide Past Entries' : 'Review Past Entries'} icon="calendar" secondary onPress={() => setShowHistory(value => !value)} />
    {showHistory ? <Card>
      <SectionTitle title="Your past pages" note={`${dates.length} ${dates.length === 1 ? 'entry' : 'entries'}`} />
      {dates.length ? dates.slice(0, historyLimit).map(date => <View key={date} style={{ gap: 6, paddingVertical: 8 }}><Text style={styles.body}>{dateLabel(date)} · {date.slice(0, 4)}</Text><Text numberOfLines={2} style={styles.small}>{data.journals[date].text}</Text><Button title={`Read journal for ${date}`} secondary onPress={() => { setSelectedDate(date); setShowHistory(false); }} /></View>) : <Text style={styles.body}>Your first saved entry will appear here. A few honest words are enough.</Text>}
      {dates.length > historyLimit ? <Button title="Show More Entries" secondary onPress={() => setHistoryLimit(value => value + 10)} /> : null}
    </Card> : null}
    <JournalEditor key={selectedDate} date={selectedDate} />
  </Screen>;
}

function JournalEditor({ date }: { date: string }) {
  const { data, commit } = useLocalData();
  const saved = data.journals[date];
  const [mood, setMood] = useState<MoodId | null>(saved?.mood ?? null);
  const [entry, setEntry] = useState(saved?.text ?? '');
  const [prompt, setPrompt] = useState<string>(reflectionPrompts[0]);
  const [answers, setAnswers] = useState<Record<string, string>>(() => Object.fromEntries(saved?.reflections.map(item => [item.question, item.answer]) ?? []));
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function save() {
    if (!mood || !entry.trim()) {
      setMessage('Choose a mood and write a few words first.');
      return;
    }
    setBusy(true); setMessage('');
    try {
      await commit(localStore.saveJournal({ date, mood, text: entry, reflections: reflectionPrompts.map(question => ({ question, answer: answers[question] ?? '' })) }));
      setMessage('Your journal has been saved on this device.');
    } catch { setMessage('Your journal couldn’t be saved. Your words are still here — please try again.'); }
    finally { setBusy(false); }
  }

  async function remove() {
    setBusy(true); setConfirmDelete(false);
    try {
      await commit(localStore.deleteJournal(date));
      setMood(null); setEntry(''); setAnswers({});
      setMessage('Your journal has been deleted.');
    } catch { setMessage('Your journal couldn’t be deleted. Please try again.'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <Card>
        <SectionTitle title="How are you feeling?" />
        <Text style={styles.body}>There’s no right way to feel. Start where you are.</Text>
        <View style={s.moods}>
          {moods.map(item => <Pressable key={item.id} disabled={busy} accessibilityRole="button" accessibilityLabel={`Feeling ${item.label.toLowerCase()}`} accessibilityState={{ selected: mood === item.id }} onPress={() => { setMood(item.id); setMessage(''); }} style={[s.mood, mood === item.id && s.moodSelected]}>
            <MoodIcon mood={item.id} /><Text style={[s.moodLabel, mood === item.id && { color: colors.purple, fontWeight: '700' }]}>{item.label}</Text>
          </Pressable>)}
        </View>
      </Card>
      <View style={{ gap: 14 }}>
        <SectionTitle title="Your evening pages" note="Just for you" />
        <TextInput accessibilityLabel="Journal entry" editable={!busy} multiline textAlignVertical="top" placeholder="What’s on your mind? You can leave it here…" placeholderTextColor="#938A9E" value={entry} onChangeText={text => { setEntry(text); setMessage(''); }} maxLength={5000} style={[styles.input, s.journalInput]} />
        <Text style={[styles.small, { textAlign: 'right' }]}>{entry.length.toLocaleString('en-US')} / 5,000</Text>
      </View>
      <Card style={s.reflection}>
        <Text style={styles.eyebrow}>A GENTLE NUDGE</Text>
        <Text style={s.prompt}>{prompt}</Text>
        <TextInput accessibilityLabel="Reflection answer" editable={!busy} multiline textAlignVertical="top" placeholder="Let your thoughts find a little space…" placeholderTextColor="#938A9E" value={answers[prompt] ?? ''} onChangeText={text => { setAnswers(current => ({ ...current, [prompt]: text })); setMessage(''); }} maxLength={2000} style={[styles.input, { minHeight: 100, lineHeight: 23 }]} />
        <Text style={styles.small}>Each question keeps its own answer.</Text>
        <View style={s.promptDots}>{reflectionPrompts.map((item, i) => <Pressable accessibilityRole="button" accessibilityLabel={`Reflection question ${i + 1}`} accessibilityState={{ selected: prompt === item }} key={item} onPress={() => setPrompt(item)} style={s.promptTarget}><View style={[s.dot, prompt === item && s.activeDot]} /></Pressable>)}</View>
      </Card>
      <HealingAudio />
      <Text style={styles.small}>{data.tarots[date] ? `Your card: ${data.tarots[date].cardName} · ${data.tarots[date].orientation}` : 'No card drawn for this day. Your journal can stand on its own.'}</Text>
      <Button title={busy ? 'Saving changes…' : saved ? 'Update Journal' : 'Save Journal'} icon="journal" disabled={busy} onPress={() => { void save(); }} />
      {saved ? <Button title="Delete Journal" secondary disabled={busy} onPress={() => setConfirmDelete(true)} /> : null}
      {message ? <Text accessibilityLiveRegion="polite" style={s.message}>{message}</Text> : null}
      <Text style={[styles.small, { textAlign: 'center' }]}>Your saved words stay on this device.</Text>
      <Modal visible={confirmDelete} transparent animationType="fade" onRequestClose={() => setConfirmDelete(false)}><View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#302B4277' }}><Card style={{ width: '100%', maxWidth: 500, alignSelf: 'center' }}><Text style={styles.sectionTitle}>Delete this journal?</Text><Text style={styles.body}>The entry for {date} and its reflection answers will be removed from this device. This can’t be undone.</Text><Button title="Delete Entry" onPress={() => { void remove(); }} /><Button title="Keep Entry" secondary onPress={() => setConfirmDelete(false)} /></Card></View></Modal>
    </>
  );
}

const s = StyleSheet.create({
  moods: { flexDirection: 'row', justifyContent: 'space-between', gap: 3, marginHorizontal: -9, marginTop: 6 },
  mood: { alignItems: 'center', paddingVertical: 12, paddingHorizontal: 3, gap: 8, flex: 1, borderRadius: 15, borderWidth: 1, borderColor: 'transparent' },
  moodSelected: { backgroundColor: colors.lavender, borderColor: '#CDBEE3' },
  moodLabel: { fontSize: 10, color: colors.secondaryText },
  journalInput: { minHeight: 200, lineHeight: 25, padding: 20, borderRadius: 22 },
  reflection: { backgroundColor: '#F0EEE7', borderColor: '#E8E3D7', gap: 12 },
  prompt: { fontFamily: serif, fontSize: 23, lineHeight: 31, color: colors.text },
  promptDots: { flexDirection: 'row', marginVertical: -10 },
  promptTarget: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CDC6D1' },
  activeDot: { width: 17, backgroundColor: colors.purple },
  message: { fontSize: 13, lineHeight: 21, textAlign: 'center', color: colors.purple },
});
