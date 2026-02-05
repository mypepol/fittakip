import { format, isToday, isYesterday, startOfDay, endOfDay } from 'date-fns';
import { tr } from 'date-fns/locale';

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'dd MMMM yyyy', { locale: tr });
}

export function formatShortDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'dd MMM', { locale: tr });
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'HH:mm');
}

export function getRelativeDay(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isToday(d)) return 'Bugun';
  if (isYesterday(d)) return 'Dun';
  return formatDate(d);
}

export function getDayRange(date: Date) {
  return {
    start: startOfDay(date).toISOString(),
    end: endOfDay(date).toISOString(),
  };
}

export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}
