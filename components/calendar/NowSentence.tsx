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
  const { today, block, nextRest, daysUntilChange } = now;

  const range = formatDateRange(nextRest.start, getLastDay(nextRest), locale, {
    withYear: nextRest.start.getFullYear() !== today.getFullYear(),
  });
  const position = t("position", { position: getPosition(block) });

  return block.type === "work" ? (
    <p className="now">
      <strong>{t("untilRest", { days: daysUntilChange, range })}</strong>{" "}
      <span>
        {t("work")} {position}
      </span>
    </p>
  ) : (
    <p className="now">
      <strong>
        {t("rest")} {t("untilWork", { days: daysUntilChange })}
      </strong>{" "}
      <span>
        {position} {t("nextRest", { range })}
      </span>
    </p>
  );
}
