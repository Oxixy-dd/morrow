import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { colors, serif } from '@/constants/theme';

export function Screen({ children }: PropsWithChildren) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.content}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function PageHeader({ eyebrow, title, subtitle, icon = 'sparkle' }: { eyebrow: string; title: string; subtitle: string; icon?: IconName }) {
  return (
    <View style={styles.header}>
      <View style={styles.between}><Text style={styles.eyebrow}>{eyebrow}</Text><View style={styles.iconBadge}><Icon name={icon} size={21} /></View></View>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.body}>{subtitle}</Text>
    </View>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ title, note }: { title: string; note?: string }) {
  return <View style={styles.between}><Text accessibilityRole="header" style={[styles.sectionTitle, { flex: 1 }]}>{title}</Text>{note ? <Text style={[styles.small, { maxWidth: '35%', textAlign: 'right' }]}>{note}</Text> : null}</View>;
}

export function Button({ title, onPress, icon, secondary, disabled }: { title: string; onPress: () => void; icon?: IconName; secondary?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, { opacity: disabled ? 0.65 : pressed ? 0.8 : 1 }]}>
      {icon ? <Icon name={icon} color={secondary ? colors.purple : '#FFFFFF'} size={19} /> : null}
      <Text style={[styles.buttonText, secondary && { color: colors.purple }]}>{title}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 32 },
  content: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: 22 },
  header: { gap: 9, paddingBottom: 2 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2.5, color: colors.purple },
  iconBadge: { height: 38, width: 38, borderRadius: 19, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 35, lineHeight: 43, fontFamily: serif, color: colors.text, letterSpacing: -0.8 },
  body: { fontSize: 14, lineHeight: 23, color: colors.secondaryText },
  small: { fontSize: 11, lineHeight: 18, color: colors.secondaryText },
  sectionTitle: { fontFamily: serif, fontSize: 22, lineHeight: 29, color: colors.text },
  card: { backgroundColor: colors.surface, borderRadius: 23, padding: 22, gap: 14, borderWidth: 1, borderColor: colors.border },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  button: { minHeight: 52, paddingVertical: 14, paddingHorizontal: 20, borderRadius: 16, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },
  secondaryButton: { backgroundColor: colors.lavender },
  buttonText: { fontSize: 14, fontWeight: '600', color: '#FFFFFF', letterSpacing: 0.2 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 15, fontSize: 15, color: colors.text, backgroundColor: colors.surface, minHeight: 50 },
  label: { color: colors.secondaryText, fontSize: 12, fontWeight: '600', marginBottom: 7 },
});
