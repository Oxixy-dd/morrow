import { useFocusEffect } from 'expo-router';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors } from '@/constants/theme';
import { Button, styles } from '@/components/ui';
import { healingTracks } from '@/data/healing-tracks';
import { randomOtherTrack } from '@/services/audio';

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function HealingAudio() {
  const [trackIndex, setTrackIndex] = useState(0);
  const track = healingTracks[trackIndex];
  const player = useAudioPlayer(track.source);
  const status = useAudioPlayerStatus(player);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(true);
  const [session, setSession] = useState(0);
  const focused = useRef(false);
  const isOpen = useRef(true);
  const pending = useRef(false);
  const wantsPlayback = useRef(false);
  const generation = useRef(0);

  // Expo Audio's documented loop setting is an imperative native-player property.
  /* eslint-disable react-hooks/immutability */
  useEffect(() => { player.loop = true; }, [player]);
  /* eslint-enable react-hooks/immutability */

  const startPlayback = useCallback(async () => {
    const request = generation.current;
    try {
      if (Platform.OS !== 'web') await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false, interruptionMode: 'mixWithOthers' });
      if (request !== generation.current || !focused.current || !isOpen.current || !wantsPlayback.current || AppState.currentState === 'background' || AppState.currentState === 'inactive') return;
      player.play();
    } catch {
      if (request === generation.current && focused.current) setError('This sound couldn’t play. Please try again.');
    }
  }, [player]);

  useFocusEffect(useCallback(() => {
    focused.current = true; isOpen.current = true; pending.current = true; wantsPlayback.current = true; generation.current++;
    setOpen(true); setError(''); setSession(value => value + 1);
    return () => {
      focused.current = false; pending.current = false; wantsPlayback.current = false; generation.current++;
      player.pause();
    };
  }, [player]));

  // Loading can finish after the tab is left, paused, or closed. Only the current
  // focused playback request may start; failed autoplay is never retried in a loop.
  useEffect(() => {
    if (!focused.current || !open || !pending.current || !status.isLoaded || !player.isLoaded) return;
    pending.current = false;
    void startPlayback();
  }, [status, player, open, session, trackIndex, startPlayback]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      generation.current++;
      if (state !== 'active') { pending.current = false; player.pause(); }
      else if (focused.current && isOpen.current && wantsPlayback.current) { pending.current = true; setSession(value => value + 1); }
    });
    return () => subscription.remove();
  }, [player]);

  async function togglePlayback() {
    try {
      setError('');
      generation.current++; pending.current = false;
      if (status.playing) { wantsPlayback.current = false; player.pause(); }
      else {
        wantsPlayback.current = true;
        if (status.didJustFinish || (status.duration > 0 && status.currentTime >= status.duration)) await player.seekTo(0);
        await startPlayback();
      }
    } catch {
      setError('This sound couldn’t play. Please try again.');
    }
  }

  async function closeAudio() {
    generation.current++; pending.current = false; wantsPlayback.current = false; isOpen.current = false;
    setOpen(false);
    try { player.pause(); if (player.isLoaded) await player.seekTo(0); setError(''); }
    catch { setError('This sound couldn’t close. Please try again.'); }
  }

  function openAudio() {
    generation.current++; pending.current = true; wantsPlayback.current = true; isOpen.current = true;
    setError(''); setOpen(true); setSession(value => value + 1);
  }

  function shuffle() {
    generation.current++; pending.current = true; wantsPlayback.current = true;
    player.pause(); setError(''); setTrackIndex(current => randomOtherTrack(current, healingTracks.length));
  }

  if (!open) return <View style={s.container}><Text style={styles.eyebrow}>HEALING AUDIO</Text><Button title="Open Audio" secondary icon="headphones" onPress={openAudio} /></View>;

  return (
    <View style={s.container}>
      <View style={styles.row}><Icon name="headphones" size={17} /><Text style={styles.eyebrow}>HEALING AUDIO</Text></View>
      <Text accessibilityLiveRegion="polite" style={styles.sectionTitle}>{track.title}</Text>
      <Text style={styles.body}>{track.description}</Text>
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
      {status.error && !status.playing ? <Text accessibilityRole="alert" style={styles.small}>{Platform.OS === 'web' && /notallowed|not allowed|interact|gesture|user|autoplay/i.test(status.error) ? 'Your browser needs a tap to start audio. Tap Play to listen.' : 'This sound couldn’t load or play. Try Play again or switch sounds.'}</Text> : null}
      <Text style={styles.small}>Plays when you enter Journal. Pauses when you leave.</Text>
      <Button title="Shuffle Sound" secondary icon="headphones" onPress={shuffle} />
      <Button title="Close Audio" secondary onPress={() => { void closeAudio(); }} />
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
