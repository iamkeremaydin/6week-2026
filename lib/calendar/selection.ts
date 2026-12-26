/**
 * Which cycle and month a place in the calendar means. The selected cycle goes along from view to view.
 * Only reads calculated cycles; the calculation itself lives in cycle-logic.ts.
 */

import { addMonths, differenceInCalendarDays, startOfWeek } from "date-fns";
import type { View } from "./place";
import { countDays, getCycleRange, type Cycle } from "./weeks";

/** A month with fewer days of a cycle than this is not where the cycle opens. */
const DAYS_TO_LAND = 7;

const countAll = (cycle: Cycle, month: Date) => {
  const { work, rest } = countDays(cycle.weeks, month);
  return work + rest;
};

export function getCycleOn(cycles: Cycle[], day: Date): Cycle | undefined {
  return cycles.find((cycle) => {
    const [first, last] = getCycleRange(cycle);
    return first <= day && day <= last;
  });
}

/** The Monday on which a cycle begins, also when New Year cuts off its first days. */
export function getCycleMonday(cycle: Cycle): Date {
  return startOfWeek(cycle.weeks[0].start, { weekStartsOn: 1 });
}

/** 0-11: the month of today, or the first one that holds at least a week of the cycle. */
export function getLandingMonth(cycle: Cycle, today: Date): number {
  const [first, last] = getCycleRange(cycle);
  if (first <= today && today <= last) return today.getMonth();
  const isShort = countAll(cycle, first) < Math.min(DAYS_TO_LAND, differenceInCalendarDays(last, first) + 1);
  return (isShort ? addMonths(first, 1) : first).getMonth();
}

interface Target {
  view: View;
  cycle?: number;
  /** 0-11 */
  month?: number;
}

/** The cycle, and for the month view the month, that belong to a place. A month decides over a cycle outside it. */
export function resolveSelection(
  { view, cycle, month }: Target,
  { year, cycles, today }: { year: number; cycles: Cycle[]; today: Date }
): { cycle: Cycle; month: number } {
  const selected =
    cycles.find(({ cycleNumber }) => cycleNumber === cycle) ?? getCycleOn(cycles, today) ?? cycles[0];
  const monthIndex = month ?? getLandingMonth(selected, today);
  if (view !== "month") return { cycle: selected, month: monthIndex };

  const date = new Date(year, monthIndex, 1);
  if (countAll(selected, date) > 0) return { cycle: selected, month: monthIndex };
  return {
    cycle: cycles.reduce((most, other) => (countAll(other, date) > countAll(most, date) ? other : most)),
    month: monthIndex,
  };
}
