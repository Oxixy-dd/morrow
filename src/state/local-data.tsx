import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { ActivityIndicator, AppState, Text, View } from 'react-native';

import { Button, styles } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useLocalDate } from '@/hooks/use-local-date';
import { localStore } from '@/services/storage';
import type { LocalData } from '@/types/models';

interface LocalDataContext {
  data: LocalData;
  today: string;
  commit: (operation: Promise<LocalData>) => Promise<LocalData>;
}
const Context = createContext<LocalDataContext | null>(null);

export function LocalDataProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<LocalData | null>(null);
  const [error, setError] = useState('');
  const today = useLocalDate();
  const commit = useCallback(async (operation: Promise<LocalData>) => {
    const result = await operation; setData(result); return result;
  }, []);
  const load = useCallback(async () => {
    try { await commit(localStore.read()); setError(''); }
    catch { setError('Your local records couldn’t be loaded. They have been kept unchanged. Please try again.'); }
  }, [commit]);
  useEffect(() => {
    let active = true;
    localStore.read().then(result => { if (active) setData(result); }).catch(() => { if (active) setError('Your local records couldn’t be loaded. They have been kept unchanged. Please try again.'); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') void load(); });
    return () => subscription.remove();
  }, [load]);
  if (error || !data) return <View style={[styles.screen, { padding: 32, alignItems: 'center', justifyContent: 'center', gap: 20 }]}>{error ? <><Text style={styles.body}>{error}</Text><Button title="Try Again" onPress={() => { void load(); }} /></> : <ActivityIndicator color={colors.purple} accessibilityLabel="Loading your local records" />}</View>;
  return <Context.Provider value={{ data, today, commit }}>{children}</Context.Provider>;
}

export function useLocalData() {
  const context = useContext(Context);
  if (!context) throw new Error('LocalDataProvider is missing.');
  return context;
}
