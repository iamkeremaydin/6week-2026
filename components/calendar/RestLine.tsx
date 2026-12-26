"use client";

import { useLocale, useTranslations } from "next-intl";
import { getLastDay, type Cycle } from "@/lib/calendar/weeks";
import { formatDateRange } from "@/lib/i18n/dateFormats";

interface RestLineProps {
  cycle: Cycle;
  /** The rest week itself stands right beside this line, so only a missing one needs words. */
  isWeekInSight?: boolean;
}

/** When a cycle rests. The last one of a year ends before its rest week. */
export function RestLine({ cycle, isWeekInSight }: RestLineProps) {
  const t = useTranslations("cycle");
  const locale = useLocale();
  const rest = cycle.weeks.filter(({ type }) => type === "rest");

  if (rest.length === 0) return <span className="rest-line">{t("closing")}</span>;
  if (isWeekInSight) return null;

  return (
    <span className="rest-line">
      <i className="rest-dot" />
      {t("rest", { range: formatDateRange(rest[0].start, getLastDay(rest[rest.length - 1]), locale) })}
    </span>
  );
}
