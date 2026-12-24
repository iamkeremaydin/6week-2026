"use client";

import { useLocale, useTranslations } from "next-intl";
import { useCycleText } from "@/hooks/useCycleText";
import { getLastDay, type Now } from "@/lib/calendar/weeks";
import { formatDateRange } from "@/lib/i18n/dateFormats";

/**
 * Says where the visitor is today, whichever year is on screen:
 * work or rest week, days until that changes, and the dates of the next rest week.
 */
export function NowSentence({ now }: { now: Now }) {
  const t = useTranslations("now");
  const locale = useLocale();
  const { getPosition } = useCycleText();
  const { block, nextRest, daysUntilChange } = now;

  return (
    <>
      <div className="now" data-week-number={block.type === "rest" ? 7 : block.weekInCycle}>
        <h1>
          <span>{t(block.type)}</span>{" "}
          <span>{t(block.type === "work" ? "untilRest" : "untilWork", { days: daysUntilChange })}</span>
        </h1>
        <p>{t("position", { position: getPosition(block), range: formatDateRange(block.start, getLastDay(block), locale) })}</p>
      </div>
      <p className="next-rest">
        <span>{t("nextRest")}</span>{" "}
        <strong>{formatDateRange(nextRest.start, getLastDay(nextRest), locale, { withYear: true })}</strong>
      </p>
    </>
  );
}
