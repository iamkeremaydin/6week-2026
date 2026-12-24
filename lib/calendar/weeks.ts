/**
 * Helpers that describe calculated weeks for the interface.
 * They only read blocks; the calculation itself lives in cycle-logic.ts.
 */

import { subDays } from "date-fns";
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

export function groupByCycle(blocks: Block[]): Cycle[] {
  const cycles = new Map<number, Block[]>();
  blocks.forEach((block) => {
    cycles.set(block.cycleNumber, [...(cycles.get(block.cycleNumber) ?? []), block]);
  });
  return Array.from(cycles, ([cycleNumber, weeks]) => ({ cycleNumber, weeks }));
}
