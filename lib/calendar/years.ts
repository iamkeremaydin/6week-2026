import { getEdition } from "@/lib/address";

/** The years that the calendar covers at this address. Each one is independent: its cycles never reach into the next. */
export function getYears(): readonly number[] {
  return { both: [2026, 2027], archive: [2026], "2027": [2027] }[getEdition()];
}

export function isSupportedYear(year: number): boolean {
  return getYears().includes(year);
}

/** The year itself, or the closest one the calendar covers. */
export function getNearestSupportedYear(year: number): number {
  const years = getYears();
  return Math.min(Math.max(year, years[0]), years[years.length - 1]);
}
