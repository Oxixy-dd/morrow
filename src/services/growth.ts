import { moods } from '../data/journal';
import type { DailyJournal, LocalData, LocalDate, MoodId } from '../types/models';
import { dateLabel, shiftDate } from '../utils/date';

export interface MoodPoint { date: LocalDate; value: number | null; label: string }

export function currentStreak(journals: Record<LocalDate, DailyJournal>, today: LocalDate): number {
  let cursor = journals[today] ? today : shiftDate(today, -1);
  let streak = 0;
  while (journals[cursor]) { streak++; cursor = shiftDate(cursor, -1); }
  return streak;
}

export function growthInsights(data: LocalData, today: LocalDate) {
  const journals = Object.values(data.journals).filter(journal => journal.date <= today);
  const points: MoodPoint[] = Array.from({ length: 7 }, (_, i) => {
    const date = shiftDate(today, i - 6);
    const journal = data.journals[date];
    const mood = journal ? moods.find(item => item.id === journal.mood) : undefined;
    return { date, value: mood?.value ?? null, label: mood?.label ?? 'No entry' };
  });
  const week = points.filter((point): point is MoodPoint & { value: number } => point.value !== null);
  const count = week.length;
  const total = week.reduce((sum, point) => sum + point.value, 0);
  const distribution = moods.map(mood => ({ label: mood.label, count: week.filter(point => point.value === mood.value).length })).filter(mood => mood.count > 0);
  const summary = count === 0 ? null : `You saved ${count} ${count === 1 ? 'entry' : 'entries'} over the last 7 days. Your average mood was ${(total / count).toFixed(1)} out of 5. Your check-ins: ${distribution.map(mood => `${mood.label.toLowerCase()} (${mood.count})`).join(', ')}.`;
  const delta = count >= 2 ? week[count - 1].value - week[0].value : null;
  const trend = delta === null ? 'Keep checking in to discover your rhythm over time.' : delta === 0 ? 'Your first and latest check-ins this week had the same mood rating.' : `Your latest check-in was ${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'point' : 'points'} ${delta > 0 ? 'higher' : 'lower'} than your first check-in this week.`;
  return {
    journalCount: journals.length,
    streak: currentStreak(data.journals, today),
    points,
    recordedDates: new Set(journals.map(journal => journal.date)),
    journalMoods: Object.fromEntries(journals.map(journal => [journal.date, journal.mood])) as Record<LocalDate, MoodId>,
    tarots: Object.values(data.tarots).filter(tarot => tarot.date <= today).sort((a, b) => b.date.localeCompare(a.date)),
    summary, trend,
    range: `${dateLabel(shiftDate(today, -6))} – ${dateLabel(today)}`,
  };
}
