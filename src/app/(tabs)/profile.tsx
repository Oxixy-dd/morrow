import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Button, Card, PageHeader, Screen, styles } from '@/components/ui';
import { colors, serif } from '@/constants/theme';
import { localStore } from '@/services/storage';
import { avatarSymbols, focusTopics, validateProfile } from '@/services/validation';
import { useLocalData } from '@/state/local-data';
import type { UserProfile } from '@/types/models';
import { parseLocalDate } from '@/utils/date';

function Avatar({ value, size = 40 }: { value: string; size?: number }) {
  if (value.startsWith('data:image/')) return <Image source={{ uri: value }} accessibilityLabel="Your avatar" style={{ width: size, height: size, borderRadius: size / 2 }} />;
  return <Icon name={value === 'star' ? 'sparkle' : value === 'sun' ? 'sun' : value === 'flower' ? 'growth' : 'moon'} color="#7963A7" size={size} />;
}

export default function ProfileScreen() {
  const { data, today, commit } = useLocalData();
  const profile = data.profile;
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);
  const [message, setMessage] = useState('');

  async function save() {
    const validation = validateProfile({ ...draft, nickname: draft.nickname.trim(), email: draft.email.trim() }, today);
    if (validation) { setError(validation); return; }
    setSaving(true); setError('');
    try { await commit(localStore.saveProfile(draft)); setEditing(false); setMessage('Your profile has been saved on this device.'); }
    catch { setError('Your profile couldn’t be saved. Please try again.'); }
    finally { setSaving(false); }
  }

  async function choosePhoto() {
    setPicking(true); setError('');
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
      if (picked.canceled || !picked.assets[0]) return;
      const decoded = await ImageManipulator.manipulate(picked.assets[0].uri, { maxWidth: 1024, maxHeight: 1024 }).renderAsync();
      const side = Math.min(decoded.width, decoded.height);
      const image = await ImageManipulator.manipulate(decoded).crop({ originX: (decoded.width - side) / 2, originY: (decoded.height - side) / 2, width: side, height: side }).resize({ width: 320, height: 320 }).renderAsync();
      const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
      if (!result.base64 || result.base64.length > 499_000) throw new Error('Image too large');
      setDraft(current => ({ ...current, avatar: `data:image/jpeg;base64,${result.base64}` }));
    } catch { setError('This photo couldn’t be opened. Please try another image or choose a symbol.'); }
    finally { setPicking(false); }
  }

  const fields: { key: 'nickname' | 'email' | 'location' | 'birthday' | 'gender'; label: string; placeholder: string }[] = [
    { key: 'nickname', label: 'Nickname', placeholder: 'Your name' },
    { key: 'email', label: 'Email', placeholder: 'you@example.com' },
    { key: 'location', label: 'Location', placeholder: 'City, country' },
    { key: 'birthday', label: 'Birthday', placeholder: 'YYYY-MM-DD' },
    { key: 'gender', label: 'Gender', placeholder: 'How you describe yourself (optional)' },
  ];

  return <>
    <Screen>
      <PageHeader eyebrow="YOUR LITTLE CORNER" title="A space of your own." subtitle="It’s lovely to have you here." icon="profile" />
      <Card style={s.identity}>
        <View style={s.avatarHalo}><View style={s.avatar}><Avatar value={profile.avatar} size={88} /></View><View style={s.avatarStar}><Icon name="sparkle" size={17} color={colors.gold} /></View></View>
        <Text style={s.name}>{profile.nickname}</Text><Text style={styles.body}>Finding magic in the everyday.</Text>
        <View style={s.previewPill}><Text style={styles.small}>Your personal space</Text></View>
      </Card>
      <Card>
        <Text accessibilityRole="header" style={styles.sectionTitle}>About you</Text>
        {fields.map(({ key, label }, i) => <View key={key} style={[s.infoRow, i > 0 && s.separator]}><Text style={styles.label}>{label}</Text><Text selectable style={s.infoValue}>{key === 'birthday' && profile.birthday ? parseLocalDate(profile.birthday).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : profile[key] || 'Not added yet'}</Text></View>)}
        <View style={[s.infoRow, s.separator]}><Text style={styles.label}>Focus topics</Text><Text style={s.infoValue}>{profile.focusTopics.join(' · ') || 'Choose what matters to you'}</Text></View>
      </Card>
      <Button title="Edit Profile" icon="edit" onPress={() => { setDraft(profile); setError(''); setEditing(true); }} />
      {message ? <Text accessibilityLiveRegion="polite" style={styles.body}>{message}</Text> : null}
      <Text style={[styles.small, { textAlign: 'center' }]}>Your details are saved on this device.</Text>
      <View style={s.signature}><Icon name="moon" color={colors.gold} size={25} /><Text style={s.signatureText}>Always becoming.</Text><Text style={styles.small}>MORROW  ·  A daily moment for you</Text></View>
    </Screen>
    <Modal visible={editing} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => { if (!saving) setEditing(false); }}>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={s.modalContent} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}>
          <Text accessibilityRole="header" style={styles.title}>Make it yours.</Text><Text style={styles.body}>A few little details about you.</Text>
          <View style={{ alignItems: 'center', gap: 14 }}><Avatar value={draft.avatar} size={80} /><View style={styles.row}>{avatarSymbols.map(symbol => <Pressable key={symbol} disabled={saving} accessibilityRole="button" accessibilityLabel={`${symbol} avatar`} accessibilityState={{ selected: draft.avatar === symbol }} onPress={() => setDraft(current => ({ ...current, avatar: symbol }))} style={{ padding: 10, borderRadius: 16, backgroundColor: draft.avatar === symbol ? colors.lavender : colors.surface }}><Avatar value={symbol} size={26} /></Pressable>)}</View></View>
          <Button title={picking ? 'Opening photo…' : 'Choose a Photo'} secondary disabled={saving || picking} onPress={() => { void choosePhoto(); }} />
          {fields.map(({ key, label, placeholder }) => <View key={key}><Text style={styles.label}>{label}{key !== 'nickname' ? ' (optional)' : ''}</Text><TextInput accessibilityLabel={label} editable={!saving} style={styles.input} value={draft[key]} placeholder={placeholder} placeholderTextColor="#938A9E" onChangeText={value => { setDraft(current => ({ ...current, [key]: value })); setError(''); }} maxLength={key === 'birthday' ? 10 : key === 'nickname' || key === 'gender' ? 60 : 100} autoCapitalize={key === 'email' ? 'none' : 'words'} keyboardType={key === 'email' ? 'email-address' : 'default'} autoCorrect={key !== 'email' && key !== 'birthday'} /></View>)}
          <View style={{ gap: 12 }}><Text style={styles.label}>Focus topics</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{focusTopics.map(topic => <Pressable key={topic} disabled={saving} accessibilityRole="button" accessibilityState={{ selected: draft.focusTopics.includes(topic) }} accessibilityLabel={`Focus on ${topic}`} onPress={() => setDraft(current => ({ ...current, focusTopics: current.focusTopics.includes(topic) ? current.focusTopics.filter(item => item !== topic) : [...current.focusTopics, topic] }))} style={{ padding: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: draft.focusTopics.includes(topic) ? colors.lavender : colors.surface }}><Text style={styles.small}>{topic}</Text></Pressable>)}</View></View>
          {error ? <Text accessibilityRole="alert" style={{ color: '#A13E55', lineHeight: 21 }}>{error}</Text> : null}
          <Button title={saving ? 'Saving profile…' : 'Save Profile'} icon="check" disabled={saving || picking} onPress={() => { void save(); }} /><Button title="Cancel" secondary disabled={saving} onPress={() => setEditing(false)} />
          <Text style={styles.small}>Confirmed changes are saved automatically on this device.</Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  </>;
}

const s = StyleSheet.create({
  identity: { alignItems: 'center', paddingVertical: 29, backgroundColor: '#EEE7F6', borderColor: '#E6DDF0', gap: 9 },
  avatarHalo: { width: 105, height: 105, borderRadius: 55, borderWidth: 1, borderColor: '#D6C8E4', padding: 7, marginBottom: 9 },
  avatar: { flex: 1, borderRadius: 50, backgroundColor: '#D7C8E6', alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: serif, fontSize: 29, color: '#65507F' },
  avatarStar: { position: 'absolute', bottom: 3, right: 2, backgroundColor: colors.background, borderRadius: 16, padding: 6 },
  name: { fontFamily: serif, fontSize: 27, color: colors.text },
  previewPill: { paddingHorizontal: 12, paddingVertical: 3, borderRadius: 12, backgroundColor: '#FFFFFF88', marginTop: 3 },
  infoRow: { paddingTop: 10, gap: 3 },
  separator: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 17 },
  infoValue: { color: colors.text, fontSize: 15, lineHeight: 23, paddingBottom: 3 },
  signature: { alignItems: 'center', gap: 13, paddingVertical: 18 },
  signatureText: { fontFamily: serif, fontSize: 23, color: colors.secondaryText, fontStyle: 'italic' },
  modalContent: { width: '100%', maxWidth: 600, alignSelf: 'center', padding: 24, paddingBottom: 48, gap: 20 },
});
