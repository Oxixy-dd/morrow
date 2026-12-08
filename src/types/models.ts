export type LocalDate = string;
export type MoodId = 'low' | 'tender' | 'okay' | 'good' | 'radiant';
export type Orientation = 'upright' | 'reversed';
export type TarotSuit = 'Wands' | 'Cups' | 'Swords' | 'Pentacles';
export type TarotCategory = 'Major Arcana' | 'Minor Arcana';

export interface TarotInspiration {
  colorName: string;
  colorHex: string;
  colorNote: string;
  outfitTitle: string;
  outfitDescription: string;
}

export interface TarotDefinition {
  id: string;
  name: string;
  category: TarotCategory;
  suit?: TarotSuit;
  uprightMeaning: string;
  reversedMeaning: string;
  keywords: string[];
  explanation: string;
}

export interface DailyTarot {
  date: LocalDate;
  cardId: string;
  cardName: string;
  category: TarotCategory;
  suit?: TarotSuit;
  orientation: Orientation;
  keywords: string[];
  meaning: string;
  explanation: string;
  theme: string;
  guidance: string;
  affirmation: string;
  drawnAt: string;
  // Older draws remain readable; their suggestions are derived from cardId.
  inspiration?: TarotInspiration;
}

export interface DailyJournal {
  date: LocalDate;
  mood: MoodId;
  text: string;
  reflections: { question: string; answer: string }[];
  tarotDate: LocalDate | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  nickname: string;
  birthday: string;
  gender: string;
  avatar: string;
  focusTopics: string[];
  email: string;
  location: string;
}

export interface LocalData {
  version: 1;
  profile: UserProfile;
  tarots: Record<LocalDate, DailyTarot>;
  journals: Record<LocalDate, DailyJournal>;
}
