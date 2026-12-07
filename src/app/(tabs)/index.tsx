import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { TarotCard } from '@/components/tarot-card';
import { Button, Card, PageHeader, Screen, SectionTitle, styles } from '@/components/ui';
import { colors, serif } from '@/constants/theme';
import { createDailyTarot } from '@/services/tarot';
import { localStore } from '@/services/storage';
import { useLocalData } from '@/state/local-data';
import { dateLabel } from '@/utils/date';

export default function TodayScreen() {
  const { data, today, commit } = useLocalData();
  const result = data.tarots[today];
  const [drawing, setDrawing] = useState(false);
  const [faceUp, setFaceUp] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const [turn] = useState(() => new Animated.Value(1));
  const revealed = !!result && (!drawing || faceUp);
  const reading = result && !drawing ? result : undefined;

  async function draw() {
    if (busy.current || result) return;
    busy.current = true; setDrawing(true); setFaceUp(false); setError('');
    try {
      await commit(localStore.draw(createDailyTarot));
      const reducedMotion = await AccessibilityInfo.isReduceMotionEnabled().catch(() => true);
      if (!reducedMotion) {
        await new Promise<void>(resolve => Animated.timing(turn, { toValue: 0, duration: 260, useNativeDriver: Platform.OS !== 'web' }).start(() => resolve()));
        setFaceUp(true);
        await new Promise<void>(resolve => Animated.timing(turn, { toValue: 1, duration: 300, useNativeDriver: Platform.OS !== 'web' }).start(() => resolve()));
      }
    } catch { setError('Your card couldn’t be saved. Please try again.'); }
    finally { turn.setValue(1); busy.current = false; setDrawing(false); }
  }
  return (
    <Screen>
      <PageHeader eyebrow="M O R R O W" title="A little magic, just for you." subtitle={dateLabel(today)} icon="sun" />
      <LinearGradient colors={['#F0E9F8', '#E8EDF6', '#F4EFE8']} style={s.hero}>
        <View style={styles.row}><Icon name="sparkle" size={15} /><Text style={styles.eyebrow}>DAILY TAROT</Text></View>
        <Text style={s.heroSubtitle}>Take a breath. Let your day unfold.</Text>
        <View style={s.deck}>
          <View style={s.backCard} />
          <View style={s.backCardTwo} />
          <Animated.View style={{ transform: [{ scaleX: turn }] }}><TarotCard revealed={revealed} card={result} /></Animated.View>
          <View style={s.starLeft}><Icon name="sparkle" color={colors.gold} size={28} /></View>
          <View style={s.starRight}><Icon name="sparkle" color={colors.gold} size={17} /></View>
        </View>
        <Text accessibilityLiveRegion="polite" style={s.cardTitle}>{reading ? reading.cardName : 'Your moment of clarity'}</Text>
        <Text style={s.heroSubtitle}>{reading ? `${reading.orientation === 'upright' ? 'Upright' : 'Reversed'} · ${reading.category}\n${reading.keywords.join(' · ')}` : 'A small ritual. A fresh perspective.'}</Text>
        <View style={s.drawButton}><Button title={drawing ? 'Revealing your card…' : reading ? 'Your card for today' : 'Draw Your Card'} icon={reading ? 'check' : 'sparkle'} onPress={() => { void draw(); }} disabled={drawing || !!result} /></View>
        {error ? <Text accessibilityRole="alert" style={s.heroSubtitle}>{error}</Text> : null}
      </LinearGradient>
      <Card>
        <Text style={styles.eyebrow}>TODAY’S THEME</Text>
        <Text style={s.theme}>{reading ? reading.theme : 'Make room for possibility'}</Text>
        <View style={s.divider} />
        <SectionTitle title="Daily Guidance" />
        <Text style={styles.body}>{reading ? reading.guidance : 'Let today begin without a rush. Notice what draws your attention, and make a little space for something that feels good. Your daily card is waiting when you’re ready.'}</Text>
      </Card>
      <Card style={s.affirmation}>
        <Icon name="moon" color={colors.gold} size={22} />
        <Text style={styles.eyebrow}>TODAY’S AFFIRMATION</Text>
        <Text style={s.quote}>“{reading ? reading.affirmation : 'I can begin this day at my own pace.'}”</Text>
      </Card>
      <View style={s.details}>
        <Card style={s.detailCard}>
          <View style={s.swatch} />
          <Text style={styles.small}>Lucky Color</Text>
          <Text style={s.detailTitle}>Soft lavender</Text>
          <Text style={styles.small}>A little calm to carry with you.</Text>
        </Card>
        <Card style={[s.detailCard, { backgroundColor: colors.blue }]}>
          <Icon name="sun" color={colors.gold} size={30} />
          <Text style={styles.small}>Outfit Inspiration</Text>
          <Text style={s.detailTitle}>Soft & effortless</Text>
          <Text style={styles.small}>Cream knits, relaxed denim, a touch of gold.</Text>
        </Card>
      </View>
      <Text style={s.footer}>A little reflection, a little wonder. Always your own path.</Text>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: 28, paddingVertical: 25, paddingHorizontal: 20, alignItems: 'center', gap: 12, overflow: 'hidden' },
  heroSubtitle: { fontSize: 12, color: colors.secondaryText, textAlign: 'center', lineHeight: 20 },
  deck: { marginTop: 12, marginBottom: 10, width: '100%', height: 272, alignItems: 'center', justifyContent: 'center' },
  backCard: { position: 'absolute', width: 174, height: 253, borderRadius: 15, backgroundColor: '#C9BCD9', transform: [{ rotate: '-10deg' }], borderWidth: 1, borderColor: '#D8C6AF' },
  backCardTwo: { position: 'absolute', width: 174, height: 253, borderRadius: 15, backgroundColor: '#D6CEE4', transform: [{ rotate: '7deg' }], borderWidth: 1, borderColor: '#C9BED9' },
  starLeft: { position: 'absolute', left: '5%', top: 70 },
  starRight: { position: 'absolute', right: '5%', bottom: 65 },
  cardTitle: { fontSize: 25, fontFamily: serif, color: colors.text },
  drawButton: { width: '100%', maxWidth: 310, marginTop: 7 },
  theme: { fontFamily: serif, fontSize: 25, color: colors.text, lineHeight: 32 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 3 },
  affirmation: { backgroundColor: '#F1ECF7', alignItems: 'center', paddingVertical: 27 },
  quote: { fontFamily: serif, fontSize: 22, lineHeight: 32, textAlign: 'center', color: colors.text },
  details: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  detailCard: { flex: 1, minWidth: 135, padding: 18, gap: 10 },
  swatch: { height: 30, width: 30, borderRadius: 15, backgroundColor: '#BBAAD6', borderWidth: 4, borderColor: '#E9E1F2' },
  detailTitle: { fontSize: 16, lineHeight: 23, fontWeight: '600', color: colors.text },
  footer: { fontSize: 11, color: colors.secondaryText, textAlign: 'center', lineHeight: 19 },
});
