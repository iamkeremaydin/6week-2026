"use client";

import { useTranslations } from "next-intl";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";
import type { Days } from "@/lib/calendar/weeks";

/** Names and day counts as complete phrases, with the user's cycle names where they exist. */
export function useCycleText() {
  const tCycle = useTranslations("cycle");
  const tDays = useTranslations("days");
  const { getCycleName } = useCycleNaming();

  return {
    /** "Website launch" or "Cycle 3" */
    getCycleTitle: (cycleNumber: number): string =>
      getCycleName(cycleNumber) ?? tCycle("name", { number: cycleNumber }),

    /** "Cycle 3: Website launch" or "Cycle 3" */
    getCycleOption: (cycleNumber: number): string => {
      const name = getCycleName(cycleNumber);
      return name ? tCycle("option", { number: cycleNumber, name }) : tCycle("name", { number: cycleNumber });
    },

    /** "7 days of work, 7 days of rest", or only one of them */
    getSplit: ({ work, rest }: Days): string =>
      tDays("split", { kind: rest === 0 ? "work" : work === 0 ? "rest" : "both", work, rest }),
  };
}
