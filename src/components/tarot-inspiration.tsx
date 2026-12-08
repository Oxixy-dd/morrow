import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card, styles } from '@/components/ui';
import { colors } from '@/constants/theme';
import { getTarotInspiration } from '@/services/tarot';
import type { DailyTarot } from '@/types/models';

export function TarotInspiration({ card }: { card?: DailyTarot }) {
  const inspiration = card ? getTarotInspiration(card) : null;
  return <View style={s.details}>
    <Card style={s.detailCard}>
      <View style={[s.swatch, { backgroundColor: inspiration?.colorHex ?? '#BBAAD6' }]} />
      <Text style={styles.small}>Lucky Color</Text>
      <Text style={s.detailTitle}>{inspiration?.colorName ?? 'A little color awaits'}</Text>
      <Text style={styles.small}>{inspiration?.colorNote ?? 'Draw your card to find your shade for the day.'}</Text>
    </Card>
    <Card style={[s.detailCard, { backgroundColor: colors.blue }]}>
      <Icon name="sun" color={colors.gold} size={30} />
      <Text style={styles.small}>Outfit Inspiration</Text>
      <Text style={s.detailTitle}>{inspiration?.outfitTitle ?? 'Your own kind of comfort'}</Text>
      <Text style={styles.small}>{inspiration?.outfitDescription ?? 'Your card will bring a little inspiration for getting dressed.'}</Text>
    </Card>
  </View>;
}

const s = StyleSheet.create({
  details: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  detailCard: { flex: 1, minWidth: 135, padding: 18, gap: 10 },
  swatch: { height: 30, width: 30, borderRadius: 15, borderWidth: 4, borderColor: '#E9E1F2' },
  detailTitle: { fontSize: 16, lineHeight: 23, fontWeight: '600', color: colors.text },
});
