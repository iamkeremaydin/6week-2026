import { buildSixPlusOneBlocks, getBlockForDate, getTotalCycles } from "./cycle-logic";
import { hasCycleNames } from "./cycle-names";
import type { CycleConfig } from "./types";
import { getNearestSupportedYear, isSupportedYear } from "./years";

/**
 * The year the calendar opens on when the address names none: the one of today.
 * In its last cycle there is little left to plan, so people without names for it start with the next year.
 */
export function getOpeningYear(today: Date, rhythm: Omit<CycleConfig, "cycleStartDate">, mayLookAhead: boolean): number {
  const year = getNearestSupportedYear(today.getFullYear());
  if (!mayLookAhead || year !== today.getFullYear() || !isSupportedYear(year + 1) || hasCycleNames(year)) return year;

  const blocks = buildSixPlusOneBlocks({ cycleStartDate: new Date(year, 0, 1), ...rhythm }, year);
  return getBlockForDate(today, blocks)?.cycleNumber === getTotalCycles(blocks) ? year + 1 : year;
}
