/** The calendar covers these years only. Each one is independent: its cycles never reach into the next. */
export const SUPPORTED_YEARS = [2026, 2027] as const;

export function isSupportedYear(year: number): boolean {
  return year >= SUPPORTED_YEARS[0] && year <= SUPPORTED_YEARS[SUPPORTED_YEARS.length - 1];
}

/** The year itself, or the closest one the calendar covers. */
export function getNearestSupportedYear(year: number): number {
  return Math.min(Math.max(year, SUPPORTED_YEARS[0]), SUPPORTED_YEARS[SUPPORTED_YEARS.length - 1]);
}
