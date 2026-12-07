import { Platform } from 'react-native';

export const colors = {
  background: '#FAF8F3',
  surface: '#FFFEFB',
  text: '#302B42',
  secondaryText: '#746C83',
  purple: '#7963A7',
  lavender: '#ECE5F6',
  blue: '#E8F0F6',
  gold: '#A98448',
  border: '#E9E3EE',
  night: '#342A50',
} as const;

export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
