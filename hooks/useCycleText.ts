"use client";

import { useTranslations } from "next-intl";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";
import type { Block } from "@/lib/calendar/types";
import type { Days } from "@/lib/calendar/weeks";

/** Names and positions as complete phrases, with the user's cycle names where they exist. */
export function useCycleText() {
  const tCycle = useTranslations("cycle");
  const tWeek = useTranslations("week");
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

    /** "Week 3 of cycle 8", "Rest week of “Website launch”" */
    getPosition: ({ type, cycleNumber, weekInCycle }: Block): string => {
      const name = getCycleName(cycleNumber);
      if (type === "rest") {
        return name ? tWeek("restOfNamedCycle", { name }) : tWeek("restOfCycle", { cycle: cycleNumber });
      }
      return name
        ? tWeek("inNamedCycle", { week: weekInCycle, name })
        : tWeek("inCycle", { week: weekInCycle, cycle: cycleNumber });
    },

    /** "49 days" */
    getLength: ({ work, rest }: Days): string => tDays("length", { days: work + rest }),

    /** "31 days, 3 of them rest", "31 days" without rest, "4 days of rest" without work */
    getLengthWithRest: ({ work, rest }: Days): string =>
      tDays(rest === 0 ? "length" : work === 0 ? "split" : "withRest", { days: work + rest, kind: "rest", work, rest }),

    /** "7 days of work, 7 days of rest", or only one of them */
    getSplit: ({ work, rest }: Days): string =>
      tDays("split", { kind: rest === 0 ? "work" : work === 0 ? "rest" : "both", work, rest }),
  };
}
