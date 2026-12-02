import { v4 as uuid } from 'uuid';
/**
 * Generate a unique ID
 */
export function generateId(): string {
  console.log(uuid());
  return uuid();
}

/**
 * Format currency value
 */
export function formatCurrency(
  value: number,
  currency: string = 'IDR',
  locale: string = 'id-ID'
): string {
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const formatted = formatter.format(Math.abs(value)).replace(/\u00a0/g, ' ');
  if (value >= 0) return formatted;

  const [, prefix, digits] = formatted.match(/^(\D*)(\d.*)$/) ?? [];
  return digits ? `${prefix}-${digits}` : `-${formatted}`;
}

/**
 * Format date
 */
export function formatDate(date: Date, locale: string = 'id-ID'): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

/**
 * Format time
 */
export function formatTime(date: Date, locale: string = 'id-ID'): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

/**
 * Parse date string
 */
export function parseDate(dateString: string): Date {
  return new Date(dateString);
}

/**
 * Get start of month
 */
export function getStartOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/**
 * Get end of month
 */
export function getEndOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/**
 * Get start of week
 */
export function getStartOfWeek(date: Date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

/**
 * Get end of week
 */
export function getEndOfWeek(date: Date = new Date()): Date {
  const start = getStartOfWeek(date);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return end;
}

export type PeriodKey = 'day' | 'week' | 'month' | 'year';

/**
 * Get start of day
 */
export function getStartOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Get end of day
 */
export function getEndOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Get start of year
 */
export function getStartOfYear(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), 0, 1);
}

/**
 * Get end of year
 */
export function getEndOfYear(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999);
}

/**
 * Get start of period (inclusive) for a given period key
 */
export function getStartOfPeriod(period: PeriodKey, date: Date = new Date()): Date {
  switch (period) {
    case 'day':
      return getStartOfDay(date);
    case 'week':
      return getStartOfWeek(date);
    case 'month':
      return getStartOfMonth(date);
    case 'year':
      return getStartOfYear(date);
  }
}

/**
 * Get start of next period (exclusive end boundary)
 */
export function addPeriod(period: PeriodKey, date: Date, delta: number): Date {
  const d = new Date(date);
  switch (period) {
    case 'day':
      d.setDate(d.getDate() + delta);
      break;
    case 'week':
      d.setDate(d.getDate() + delta * 7);
      break;
    case 'month':
      d.setMonth(d.getMonth() + delta);
      break;
    case 'year':
      d.setFullYear(d.getFullYear() + delta);
      break;
  }
  return d;
}

/**
 * Get inclusive [start, end] range for a period
 */
export function getPeriodRange(
  period: PeriodKey,
  date: Date = new Date()
): { start: Date; end: Date } {
  const start = getStartOfPeriod(period, date);
  const end = addPeriod(period, start, 1);
  end.setMilliseconds(end.getMilliseconds() - 1);
  return { start, end };
}

/**
 * Calculate days difference
 */
export function daysBetween(date1: Date, date2: Date): number {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round(Math.abs((new Date(date1).getTime() - new Date(date2).getTime()) / oneDay));
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: any;

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
