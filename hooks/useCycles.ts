"use client";

import { useMemo } from "react";
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";
import type { CycleConfig } from "@/lib/calendar/types";
import { groupByCycle, type Cycle } from "@/lib/calendar/weeks";
import { SUPPORTED_YEARS } from "@/lib/calendar/years";

/** The calculated cycles of every year on offer. The views need two of them, because the arrows lead across New Year. */
export function useCycles({ workWeeks, restWeeks, weekStartsOn }: Omit<CycleConfig, "cycleStartDate">): Map<number, Cycle[]> {
  return useMemo(
    () =>
      new Map(
        SUPPORTED_YEARS.map((year) => {
          const config = { cycleStartDate: new Date(year, 0, 1), workWeeks, restWeeks, weekStartsOn };
          return [year, groupByCycle(buildSixPlusOneBlocks(config, year))];
        })
      ),
    [workWeeks, restWeeks, weekStartsOn]
  );
}
