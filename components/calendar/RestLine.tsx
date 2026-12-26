"use client";

import { useLocale, useTranslations } from "next-intl";
import { getLastDay, type Cycle } from "@/lib/calendar/weeks";
import { formatDateRange } from "@/lib/i18n/dateFormats";

/** When a cycle rests. The last one of a year ends before its rest week. */
export function RestLine({ cycle }: { cycle: Cycle }) {
  const t = useTranslations("cycle");
  const locale = useLocale();
  const rest = cycle.weeks.filter(({ type }) => type === "rest");

  if (rest.length === 0) return <span className="rest-line">{t("closing")}</span>;

  const [first, last] = [rest[0].start, getLastDay(rest[rest.length - 1])];
  const short = first.getMonth() !== last.getMonth();
  return (
    <span className="rest-line">
      <i className="rest-dot" />
      {t("rest", { range: formatDateRange(first, last, locale, { short }) })}
    </span>
  );
}
