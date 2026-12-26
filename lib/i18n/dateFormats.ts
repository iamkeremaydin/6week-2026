import { format as dateFnsFormat } from 'date-fns';
import { tr, enUS } from 'date-fns/locale';

/**
 * Locale-aware date formatting utilities for Turkish and English.
 * Turkish: Day-first format (1 Ocak 2026)
 * English: Month-first format (January 1, 2026)
 */

const locales = {
  en: enUS,
  tr: tr,
} as const;

export type Locale = keyof typeof locales;

/** Dash that keeps both days of a range on one line. */
const DASH = '\u2060–\u2060';

/** Keeps a day and its month on one line. */
const NBSP = '\u00a0';

/**
 * Format a date according to the specified locale and pattern
 */
export function formatDate(
  date: Date,
  formatStr: string,
  locale: Locale = 'en'
): string {
  return dateFnsFormat(date, formatStr, { locale: locales[locale] });
}

/** Short weekday names, starting on Monday */
export function getShortWeekdayNames(locale: Locale): string[] {
  // 2024-01-01 was a Monday
  return Array.from({ length: 7 }, (_, index) => formatDate(new Date(2024, 0, index + 1), 'EEE', locale));
}

interface DateRangeOptions {
  /** Adds the year at the end */
  withYear?: boolean;
  /** Uses short month names */
  short?: boolean;
}

/**
 * Format a date range within one year, naming the month once if both days share it
 * English: "February 8–14, 2027", "November 30 – December 6"
 * Turkish: "8–14 Şubat 2027", "30 Kasım – 6 Aralık"
 * A range that needs two lines breaks only after its dash
 *
 * @param lastDay - Last day of the range, inclusive
 */
export function formatDateRange(
  firstDay: Date,
  lastDay: Date,
  locale: Locale,
  { withYear = false, short = false }: DateRangeOptions = {}
): string {
  const month = (date: Date) => formatDate(date, short ? 'MMM' : 'MMMM', locale);
  const isSameMonth = firstDay.getMonth() === lastDay.getMonth();
  const isOneDay = isSameMonth && firstDay.getDate() === lastDay.getDate();
  const days = isOneDay ? `${firstDay.getDate()}` : `${firstDay.getDate()}${DASH}${lastDay.getDate()}`;

  if (locale === 'tr') {
    const range = isSameMonth
      ? `${days}${NBSP}${month(lastDay)}`
      : `${firstDay.getDate()}${NBSP}${month(firstDay)}${NBSP}– ${lastDay.getDate()}${NBSP}${month(lastDay)}`;
    return withYear ? `${range} ${lastDay.getFullYear()}` : range;
  }

  const range = isSameMonth
    ? `${month(firstDay)}${NBSP}${days}`
    : `${month(firstDay)}${NBSP}${firstDay.getDate()}${NBSP}– ${month(lastDay)}${NBSP}${lastDay.getDate()}`;
  return withYear ? `${range}, ${lastDay.getFullYear()}` : range;
}

/** Splits a range into two lines: "8–14" and "Şubat" within a month, or else after its dash. */
export function splitRange(range: string): string[] {
  const [from, to] = range.split("– ");
  return to ? [`${from}–`, to] : range.split(NBSP);
}

/**
 * Format a date with day of week
 * English: "Monday, January 1, 2026"
 * Turkish: "1 Ocak 2026 Pazartesi"
 */
export function formatFullDateWithWeekday(
  date: Date,
  locale: Locale = 'en'
): string {
  return formatDate(date, locale === 'tr' ? 'd MMMM yyyy EEEE' : 'EEEE, MMMM d, yyyy', locale);
}

/**
 * Format month and year
 * English: "January 2026"
 * Turkish: "Ocak 2026"
 */
export function formatMonthYear(
  date: Date,
  locale: Locale = 'en'
): string {
  return formatDate(date, 'MMMM yyyy', locale);
}
