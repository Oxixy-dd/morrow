import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { localDateKey } from '@/utils/date';

export function useLocalDate() {
  const [today, setToday] = useState(() => localDateKey());
  useEffect(() => {
    const refresh = () => setToday(localDateKey());
    const timer = setInterval(refresh, 1000);
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  return today;
}
