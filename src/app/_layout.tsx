import { Stack } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';

import { LocalDataProvider } from '@/state/local-data';

export default function RootLayout() {
  return (
    <LocalDataProvider>
      {Platform.OS === 'web' ? <Head><title>Morrow</title></Head> : null}
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </LocalDataProvider>
  );
}
