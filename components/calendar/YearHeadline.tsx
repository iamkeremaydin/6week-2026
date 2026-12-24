"use client";

import { useTranslations } from "next-intl";

interface YearHeadlineProps {
  cycleCount: number;
  workWeeks: number;
  restWeeks: number;
}

/** The promise of the page: a whole year is a few short cycles of work and rest. */
export function YearHeadline({ cycleCount, workWeeks, restWeeks }: YearHeadlineProps) {
  const t = useTranslations("headline");

  return (
    <div className="headline">
      <h1 tabIndex={-1}>
        <span>{t("year", { count: cycleCount })}</span>{" "}
        <span>{t("rhythm", { work: workWeeks, rest: restWeeks })}</span>
      </h1>
    </div>
  );
}
