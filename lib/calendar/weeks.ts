/**
 * Helpers that describe calculated weeks for the interface.
 * They only read blocks; the calculation itself lives in cycle-logic.ts.
 */

import {
  addMonths,
  differenceInCalendarDays,
  eachMonthOfInterval,
  max,
  min,
  startOfMonth,
  subDays,
} from "date-fns";
import type { Block, FilterOptions } from "./types";

export type WeekState = "past" | "current" | "future";

export interface Cycle {
  cycleNumber: number;
  weeks: Block[];
}

/** Last day of a week. The stored end is the day after it. */
export function getLastDay(block: Block): Date {
  return subDays(block.end, 1);
}

export function getWeekState(block: Block, today: Date): WeekState {
  if (block.end <= today) return "past";
  return block.start <= today ? "current" : "future";
}

export function matchesFilter(block: Block, { blockType = "all", cycleNumber }: FilterOptions): boolean {
  return (blockType === "all" || block.type === blockType) && (!cycleNumber || block.cycleNumber === cycleNumber);
}

export function hasFilter({ blockType = "all", cycleNumber }: FilterOptions): boolean {
  return blockType !== "all" || cycleNumber !== undefined;
}

/** Whether all weeks of a cycle have passed. */
export function isCycleOver({ weeks }: Cycle, today: Date): boolean {
  return weeks.every((week) => getWeekState(week, today) === "past");
}

export function groupByCycle(blocks: Block[]): Cycle[] {
  const cycles = new Map<number, Block[]>();
  blocks.forEach((block) => {
    cycles.set(block.cycleNumber, [...(cycles.get(block.cycleNumber) ?? []), block]);
  });
  return Array.from(cycles, ([cycleNumber, weeks]) => ({ cycleNumber, weeks }));
}

/** Calendar days, split into work and rest. */
export interface Days {
  work: number;
  rest: number;
}

export interface GoalShare extends Days {
  cycleNumber: number;
}

export interface MonthShare extends Days {
  /** The first day of the month. */
  month: Date;
}

/** Counts the days of these weeks that lie in one month, or all of them. */
export function countDays(weeks: Block[], month?: Date): Days {
  const days = { work: 0, rest: 0 };
  weeks.forEach(({ type, start, end }) => {
    const from = month ? max([start, startOfMonth(month)]) : start;
    const to = month ? min([end, startOfMonth(addMonths(month, 1))]) : end;
    days[type] += Math.max(differenceInCalendarDays(to, from), 0);
  });
  return days;
}

/** How a month is divided between the cycles. In a year of the calendar the days add up to the whole month. */
export function getSharesOfMonth(blocks: Block[], month: Date): GoalShare[] {
  return groupByCycle(blocks)
    .map(({ cycleNumber, weeks }) => ({ cycleNumber, ...countDays(weeks, month) }))
    .filter(({ work, rest }) => work + rest > 0);
}

/** How the days of a cycle are divided between the months it covers. */
export function getMonthsOfCycle({ weeks }: Cycle): MonthShare[] {
  const interval = { start: weeks[0].start, end: getLastDay(weeks[weeks.length - 1]) };
  return eachMonthOfInterval(interval).map((month) => ({ month, ...countDays(weeks, month) }));
}

/** From the first to the last day of a cycle. */
export function getCycleRange({ weeks }: Cycle): [Date, Date] {
  return [weeks[0].start, getLastDay(weeks[weeks.length - 1])];
}
