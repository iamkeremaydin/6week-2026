/** Dates in Turkish and English, with the names that the browser has for months and weekdays. */

export type Locale = 'en' | 'tr';

const createFormats = (locale: Locale) => ({
  month: new Intl.DateTimeFormat(locale, { month: 'long' }),
  shortMonth: new Intl.DateTimeFormat(locale, { month: 'short' }),
  monthYear: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
  shortWeekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
});

/** They are slow to create, so each language gets them once. */
const formats: Partial<Record<Locale, ReturnType<typeof createFormats>>> = {};

const getFormats = (locale: Locale) => (formats[locale] ??= createFormats(locale));

/** Dash that keeps both days of a range on one line. */
const DASH = '\u2060–\u2060';

/** Keeps a day and its month on one line. */
const NBSP = '\u00a0';

/** English: "January". Turkish: "Ocak". */
export const formatMonth = (date: Date, locale: Locale) => getFormats(locale).month.format(date);

/** English: "Jan". Turkish: "Oca". */
export const formatShortMonth = (date: Date, locale: Locale) => getFormats(locale).shortMonth.format(date);

/** English: "January 2026". Turkish: "Ocak 2026". */
export const formatMonthYear = (date: Date, locale: Locale) => getFormats(locale).monthYear.format(date);

/** Short weekday names, starting on Monday. */
export function getShortWeekdayNames(locale: Locale): string[] {
  // 2024-01-01 was a Monday
  return Array.from({ length: 7 }, (_, index) => getFormats(locale).shortWeekday.format(new Date(2024, 0, index + 1)));
}

/**
 * Format a date range within one year, naming the month once if both days share it
 * English: "February 8–14", "November 30 – December 6"
 * Turkish: "8–14 Şubat", "30 Kasım – 6 Aralık"
 * A range that needs two lines breaks only after its dash
 *
 * @param lastDay - Last day of the range, inclusive
 */
export function formatDateRange(firstDay: Date, lastDay: Date, locale: Locale): string {
  const month = (date: Date) => formatMonth(date, locale);
  const isSameMonth = firstDay.getMonth() === lastDay.getMonth();
  const isOneDay = isSameMonth && firstDay.getDate() === lastDay.getDate();
  const days = isOneDay ? `${firstDay.getDate()}` : `${firstDay.getDate()}${DASH}${lastDay.getDate()}`;

  if (locale === 'tr') {
    return isSameMonth
      ? `${days}${NBSP}${month(lastDay)}`
      : `${firstDay.getDate()}${NBSP}${month(firstDay)}${NBSP}– ${lastDay.getDate()}${NBSP}${month(lastDay)}`;
  }

  return isSameMonth
    ? `${month(firstDay)}${NBSP}${days}`
    : `${month(firstDay)}${NBSP}${firstDay.getDate()}${NBSP}– ${month(lastDay)}${NBSP}${lastDay.getDate()}`;
}
