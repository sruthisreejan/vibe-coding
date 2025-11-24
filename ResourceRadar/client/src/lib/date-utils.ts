import { format, parseISO, startOfWeek, addDays, subDays, isToday as isTodayFn } from 'date-fns';

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
}

export function formatDisplayDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'EEEE, MMMM d, yyyy');
}

export function getTodayString(): string {
  return formatDate(new Date());
}

export function isToday(dateString: string): boolean {
  return isTodayFn(parseISO(dateString));
}

export function getWeekDates(): string[] {
  const today = new Date();
  const start = startOfWeek(today, { weekStartsOn: 1 }); // Monday
  return Array.from({ length: 7 }, (_, i) => formatDate(addDays(start, i)));
}

export function getPreviousDay(dateString: string): string {
  return formatDate(subDays(parseISO(dateString), 1));
}

export function getNextDay(dateString: string): string {
  return formatDate(addDays(parseISO(dateString), 1));
}

export function getDayOfWeek(dateString: string): string {
  return format(parseISO(dateString), 'EEE');
}
