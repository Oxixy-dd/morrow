import type { LocalData } from '../types/models';
import { isLocalDate } from '../utils/date';

export function historyDates(data: LocalData, today: string) {
  return [...new Set([...Object.keys(data.tarots), ...Object.keys(data.journals)])]
    .filter(date => isLocalDate(date) && date <= today).sort().reverse();
}

export function reviewForDate(data: LocalData, date: string, today: string) {
  if (!isLocalDate(date) || date > today) return null;
  const tarot = data.tarots[date];
  const journal = data.journals[date];
  return tarot || journal ? { date, tarot, journal } : null;
}
