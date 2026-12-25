"use client";

import { useMemo, useState } from "react";
import {
  buildSixPlusOneBlocks,
  getBlocksByType,
  getBlocksByCycle,
  getTotalCycles,
} from "@/lib/calendar/cycle-logic";
import type { Block, CycleConfig, FilterOptions, BlockType } from "@/lib/calendar/types";

interface UseCycleLogicProps {
  year: number;
  cycleStartDate: Date;
  workWeeks?: number;
  restWeeks?: number;
  weekStartsOn?: 0 | 1;
}

interface UseCycleLogicReturn {
  blocks: Block[];
  filteredBlocks: Block[];
  totalCycles: number;
  filterOptions: FilterOptions;
  setFilterOptions: (options: FilterOptions) => void;
}

/**
 * Manages calendar cycle state and provides filtered block data.
 * Handles block generation and filtering with memoization for performance.
 * 
 * @param props - Calendar configuration and cycle parameters
 * @returns Memoized blocks and filters
 * @example
 * ```tsx
 * const { blocks, filteredBlocks, setFilterOptions } = useCycleLogic({
 *   year: 2026,
 *   cycleStartDate: new Date(2026, 0, 1),
 *   workWeeks: 6,
 *   restWeeks: 1
 * });
 * ```
 */
export function useCycleLogic({
  year,
  cycleStartDate,
  workWeeks = 6,
  restWeeks = 1,
  weekStartsOn = 1,
}: UseCycleLogicProps): UseCycleLogicReturn {
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    blockType: "all",
  });

  const blocks = useMemo(() => {
    const config: CycleConfig = {
      cycleStartDate,
      workWeeks,
      restWeeks,
      weekStartsOn,
    };
    return buildSixPlusOneBlocks(config, year);
  }, [year, cycleStartDate, workWeeks, restWeeks, weekStartsOn]);

  const filteredBlocks = useMemo(() => {
    let result = blocks;

    if (filterOptions.blockType && filterOptions.blockType !== "all") {
      result = getBlocksByType(result, filterOptions.blockType as BlockType);
    }

    if (filterOptions.cycleNumber) {
      result = getBlocksByCycle(result, filterOptions.cycleNumber);
    }

    return result;
  }, [blocks, filterOptions]);

  const totalCycles = useMemo(() => getTotalCycles(blocks), [blocks]);

  // Years can differ in cycle count, so drop a cycle filter that the displayed year cannot match
  if (
    filterOptions.cycleNumber &&
    !blocks.some((block) => block.cycleNumber === filterOptions.cycleNumber)
  ) {
    setFilterOptions({ ...filterOptions, cycleNumber: undefined });
  }

  return {
    blocks,
    filteredBlocks,
    totalCycles,
    filterOptions,
    setFilterOptions,
  };
}

