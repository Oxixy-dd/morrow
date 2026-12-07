import AsyncStorage from '@react-native-async-storage/async-storage';

import { createLocalStore } from './local-store';

export const localStore = createLocalStore(AsyncStorage);
