import type { LocalDate } from '../types/models';

export function localDateKey(date = new Date()): LocalDate {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function isLocalDate(value: unknown): value is LocalDate {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parseLocalDate(value);
  return Number.isFinite(date.getTime()) && localDateKey(date) === value;
}

export function shiftDate(value: LocalDate, days: number): LocalDate {
  const date = parseLocalDate(value);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

export function dateLabel(date: Date | LocalDate = new Date()) {
  return (typeof date === 'string' ? parseLocalDate(date) : date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}
