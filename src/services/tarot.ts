import { tarotDeck } from '../data/tarot';
import { inspirationForCard } from '../data/tarot-inspiration';
import type { DailyTarot } from '../types/models';

export function createDailyTarot(date: string, instant: Date, random: () => number = Math.random): DailyTarot {
  const card = tarotDeck[Math.min(tarotDeck.length - 1, Math.max(0, Math.floor(random() * tarotDeck.length)))];
  const orientation = random() < 0.5 ? 'upright' : 'reversed';
  const meaning = orientation === 'upright' ? card.uprightMeaning : card.reversedMeaning;
  return {
    date, cardId: card.id, cardName: card.name, category: card.category, ...(card.suit ? { suit: card.suit } : {}), orientation,
    keywords: [...card.keywords], meaning, explanation: card.explanation,
    theme: orientation === 'upright' ? card.keywords[0] : `A gentler look at ${card.keywords[0].toLowerCase()}`,
    guidance: `${meaning} ${card.explanation} ${orientation === 'upright' ? 'Choose one small action that brings this idea into your day.' : 'Take this as an invitation to pause and adjust, rather than a prediction of what will happen.'}`,
    affirmation: orientation === 'upright' ? 'I can meet this day with curiosity, care, and one thoughtful step.' : 'I can pause, listen to my needs, and choose a gentler next step.',
    drawnAt: instant.toISOString(),
    inspiration: inspirationForCard(card.id, orientation === 'reversed'),
  };
}

export function getTarotInspiration(card: DailyTarot) {
  return card.inspiration ?? inspirationForCard(card.cardId, card.orientation === 'reversed');
}
