import type { AudioSource } from 'expo-audio';

export const healingTracks: { id: string; title: string; description: string; source: AudioSource }[] = [
  { id: 'quiet-orbit', title: 'Quiet orbit', description: 'A soft place to land. Unclench your jaw, let your shoulders drop, and just be.', source: require('../../assets/audio/quiet-orbit.wav') },
  { id: 'moonlit-tide', title: 'Moonlit tide', description: 'Slow, warm tones rise and fall. Let your thoughts move at their own pace.', source: require('../../assets/audio/moonlit-tide.wav') },
  { id: 'dawn-drift', title: 'Dawn drift', description: 'Light, spacious notes for a gentle reset. There is no hurry to find the words.', source: require('../../assets/audio/dawn-drift.wav') },
];
