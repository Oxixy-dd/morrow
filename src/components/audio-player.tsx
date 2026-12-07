import { useFocusEffect } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors } from '@/constants/theme';
import { Button, styles } from '@/components/ui';

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function HealingAudio() {
  const player = useAudioPlayer(require('../../assets/audio/quiet-orbit.wav'));
  const status = useAudioPlayerStatus(player);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(true);

  useFocusEffect(useCallback(() => () => { player.pause(); }, [player]));

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => { if (state !== 'active') player.pause(); });
    return () => subscription.remove();
  }, [player]);

  async function togglePlayback() {
    try {
      setError('');
      if (status.playing) player.pause();
      else {
        if (status.didJustFinish || (status.duration > 0 && status.currentTime >= status.duration)) await player.seekTo(0);
        player.play();
      }
    } catch {
      setError('This sound couldn’t play. Please try again.');
    }
  }

  async function closeAudio() {
    try { player.pause(); await player.seekTo(0); setOpen(false); setError(''); }
    catch { setError('This sound couldn’t close. Please try again.'); }
  }

  if (!open) return <View style={s.container}><Text style={styles.eyebrow}>HEALING AUDIO</Text><Button title="Open Audio" secondary icon="headphones" onPress={() => setOpen(true)} /></View>;

  return (
    <View style={s.container}>
      <View style={styles.row}><Icon name="headphones" size={17} /><Text style={styles.eyebrow}>HEALING AUDIO</Text></View>
      <Text style={styles.sectionTitle}>Quiet orbit</Text>
      <Text style={styles.body}>A soft place to land. Unclench your jaw, let your shoulders drop, and just be.</Text>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel={status.playing ? 'Pause healing audio' : 'Play healing audio'} disabled={!status.isLoaded} accessibilityState={{ disabled: !status.isLoaded }} onPress={() => { void togglePlayback(); }} style={({ pressed }) => [s.play, { opacity: pressed || !status.isLoaded ? 0.6 : 1 }]}>
          <Icon name={status.playing ? 'pause' : 'play'} color="#FFFFFF" size={23} />
        </Pressable>
        <View style={s.track}>
          <View style={s.waveform}>{Array.from({ length: 35 }, (_, i) => <View key={i} style={[s.bar, { height: 8 + Math.sin(i * 1.8) ** 2 * 21, backgroundColor: i / 35 <= status.currentTime / (status.duration || 1) ? colors.purple : '#CDC2DE' }]} />)}</View>
          <View style={styles.between}><Text style={styles.small}>{clock(status.currentTime)}</Text><Text style={styles.small}>{status.isLoaded ? clock(status.duration) : 'Loading…'} · ambient sound</Text></View>
        </View>
      </View>
      {error ? <Text accessibilityRole="alert" style={styles.small}>{error}</Text> : null}
      <Button title="Close Audio" secondary disabled={!status.isLoaded} onPress={() => { void closeAudio(); }} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { backgroundColor: '#EBE5F3', padding: 22, gap: 13, borderRadius: 23 },
  play: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, gap: 6 },
  waveform: { height: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 2, overflow: 'hidden' },
  bar: { width: 3, borderRadius: 2, flexShrink: 1 },
});
