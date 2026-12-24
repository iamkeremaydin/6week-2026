/**
 * Helpers that describe calculated weeks for the interface.
 * They only read blocks; the calculation itself lives in cycle-logic.ts.
 */

import { differenceInCalendarDays, subDays } from "date-fns";
import type { Block, BlockType, FilterOptions } from "./types";

export type WeekState = "past" | "current" | "future";

export interface Cycle {
  cycleNumber: number;
  weeks: Block[];
}

/** Where the visitor is today, and what comes next, even if that is in the following year. */
export interface Now {
  today: Date;
  block: Block;
  nextRest: Block;
  /** Days until the other kind of week starts. */
  daysUntilChange: number;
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

export function groupByCycle(blocks: Block[]): Cycle[] {
  const cycles = new Map<number, Block[]>();
  blocks.forEach((block) => {
    cycles.set(block.cycleNumber, [...(cycles.get(block.cycleNumber) ?? []), block]);
  });
  return Array.from(cycles, ([cycleNumber, weeks]) => ({ cycleNumber, weeks }));
}

/**
 * Describes today from the calculated weeks of its own year and the year after.
 *
 * @param getBlocks - Calculates the weeks of a year
 * @returns Undefined if today is in no calculated week
 */
export function getNow(today: Date, getBlocks: (year: number) => Block[]): Now | undefined {
  const year = today.getFullYear();
  const blocks = [...getBlocks(year), ...getBlocks(year + 1)];
  const findNext = (type: BlockType) => blocks.find((block) => block.type === type && block.start > today);

  const block = blocks.find((candidate) => getWeekState(candidate, today) === "current");
  const nextRest = findNext("rest");
  const nextChange = block && findNext(block.type === "work" ? "rest" : "work");
  if (!block || !nextRest || !nextChange) {
    return undefined;
  }
  return { today, block, nextRest, daysUntilChange: differenceInCalendarDays(nextChange.start, today) };
}
