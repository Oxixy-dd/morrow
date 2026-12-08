import type { DailyJournal, DailyTarot, LocalData, UserProfile } from '../types/models';
import { isLocalDate, localDateKey } from '../utils/date';

export const moodIds = ['low', 'tender', 'okay', 'good', 'radiant'] as const;
export const focusTopics = ['Calm', 'Confidence', 'Relationships', 'Self-discovery', 'Career'] as const;
export const avatarSymbols = ['moon', 'star', 'sun', 'flower'] as const;
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');

export function isProfile(value: unknown): value is UserProfile {
  return isObject(value) && ['nickname', 'birthday', 'gender', 'avatar', 'email', 'location'].every(key => typeof value[key] === 'string') && isStringArray(value.focusTopics);
}

export function validateProfile(profile: UserProfile, today = localDateKey()): string | null {
  if (!profile.nickname.trim() || profile.nickname.trim().length > 60) return 'Please enter a nickname with 1–60 characters.';
  if (profile.birthday && (!isLocalDate(profile.birthday) || profile.birthday < '1900-01-01' || profile.birthday > today)) return 'Please enter a real birthday in YYYY-MM-DD format, between 1900 and today.';
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) return 'Please enter a valid email address, or leave it blank.';
  if (profile.gender.length > 60 || profile.location.length > 100) return 'Please keep your personal details under 100 characters.';
  if (!avatarSymbols.includes(profile.avatar as (typeof avatarSymbols)[number]) && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(profile.avatar)) return 'Please choose a valid avatar.';
  if (profile.avatar.length > 500_000) return 'Please choose a smaller avatar image.';
  if (new Set(profile.focusTopics).size !== profile.focusTopics.length || profile.focusTopics.some(topic => !focusTopics.includes(topic as (typeof focusTopics)[number]))) return 'Please choose a topic from the list.';
  return null;
}

export function isTarot(value: unknown): value is DailyTarot {
  if (isObject(value) && value.inspiration !== undefined) {
    const item = value.inspiration;
    if (!isObject(item) || !['colorName', 'colorNote', 'outfitTitle', 'outfitDescription'].every(key => typeof item[key] === 'string') || typeof item.colorHex !== 'string' || !/^#[0-9a-f]{6}$/i.test(item.colorHex)) return false;
  }
  return isObject(value) && isLocalDate(value.date) && ['cardId', 'cardName', 'meaning', 'explanation', 'theme', 'guidance', 'affirmation', 'drawnAt'].every(key => typeof value[key] === 'string') && (value.orientation === 'upright' || value.orientation === 'reversed') && (value.category === 'Major Arcana' || value.category === 'Minor Arcana') && (value.suit === undefined || ['Wands', 'Cups', 'Swords', 'Pentacles'].includes(String(value.suit))) && isStringArray(value.keywords);
}

export function isJournal(value: unknown): value is DailyJournal {
  return isObject(value) && isLocalDate(value.date) && moodIds.some(mood => mood === value.mood) && typeof value.text === 'string' && value.text.trim().length > 0 && value.text.length <= 5000 && Array.isArray(value.reflections) && value.reflections.every(item => isObject(item) && typeof item.question === 'string' && typeof item.answer === 'string' && item.answer.length <= 2000) && (value.tarotDate === null || value.tarotDate === value.date) && typeof value.createdAt === 'string' && typeof value.updatedAt === 'string';
}

export function parseData(raw: string): LocalData {
  const value: unknown = JSON.parse(raw);
  if (!isObject(value) || value.version !== 1 || !isProfile(value.profile) || validateProfile(value.profile) || !isObject(value.tarots) || !isObject(value.journals)) throw new Error('Your local data could not be read. It has been kept unchanged. Please try again.');
  if (Object.entries(value.tarots).some(([date, tarot]) => !isTarot(tarot) || tarot.date !== date) || Object.entries(value.journals).some(([date, journal]) => !isJournal(journal) || journal.date !== date || (journal.tarotDate !== null && !Object.hasOwn(value.tarots as object, date)))) throw new Error('Your local records could not be read. They have been kept unchanged.');
  return value as unknown as LocalData;
}
