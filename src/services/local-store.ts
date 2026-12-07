import type { DailyJournal, DailyTarot, LocalData, UserProfile } from '../types/models';
import { localDateKey } from '../utils/date';
import { isJournal, isTarot, parseData, validateProfile } from './validation';

export const STORAGE_KEY = '@morrow/local-data/v1';
export const defaultProfile: UserProfile = { nickname: 'Friend', birthday: '', gender: '', avatar: 'moon', focusTopics: [], email: '', location: '' };
export const emptyData = (): LocalData => ({ version: 1, profile: { ...defaultProfile, focusTopics: [] }, tarots: {}, journals: {} });
export interface StorageAdapter { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<unknown> }

// Every read/modify/write goes through the same queue. A rejected write does not
// replace the last valid data, and does not prevent the next operation.
export function createLocalStore(adapter: StorageAdapter, now: () => Date = () => new Date()) {
  let queue: Promise<unknown> = Promise.resolve();
  function serial<T>(operation: () => Promise<T>): Promise<T> {
    const next = queue.then(operation);
    queue = next.catch(() => undefined);
    return next;
  }
  async function read(): Promise<LocalData> {
    const raw = await adapter.getItem(STORAGE_KEY);
    return raw === null ? emptyData() : parseData(raw);
  }
  async function write(data: LocalData) { await adapter.setItem(STORAGE_KEY, JSON.stringify(data)); return data; }
  return {
    read: () => serial(read),
    draw: (create: (date: string, instant: Date) => DailyTarot) => serial(async () => {
      const data = await read(); const instant = now(); const date = localDateKey(instant);
      if (data.tarots[date]) return data;
      const tarot = create(date, instant);
      if (!isTarot(tarot) || tarot.date !== date) throw new Error('This card could not be saved. Please try again.');
      data.tarots[date] = tarot;
      if (data.journals[date]) data.journals[date].tarotDate = date;
      return write(data);
    }),
    saveJournal: (input: Pick<DailyJournal, 'date' | 'mood' | 'text' | 'reflections'>) => serial(async () => {
      const data = await read(); const instant = now(); const today = localDateKey(instant);
      if (input.date > today) throw new Error('A journal can’t be saved for a future date.');
      const existing = data.journals[input.date];
      const journal: DailyJournal = { ...input, text: input.text.trim(), reflections: input.reflections.map(item => ({ question: item.question, answer: item.answer.trim() })), tarotDate: data.tarots[input.date] ? input.date : null, createdAt: existing?.createdAt ?? instant.toISOString(), updatedAt: instant.toISOString() };
      if (!isJournal(journal)) throw new Error('Choose a mood and write a few words before saving.');
      data.journals[input.date] = journal;
      return write(data);
    }),
    deleteJournal: (date: string) => serial(async () => { const data = await read(); delete data.journals[date]; return write(data); }),
    saveProfile: (profile: UserProfile) => serial(async () => {
      const clean: UserProfile = { ...profile, nickname: profile.nickname.trim(), birthday: profile.birthday.trim(), gender: profile.gender.trim(), email: profile.email.trim(), location: profile.location.trim(), focusTopics: [...profile.focusTopics] };
      const error = validateProfile(clean, localDateKey(now())); if (error) throw new Error(error);
      const data = await read(); data.profile = clean; return write(data);
    }),
  };
}
