"use client";

import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { CloseIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block } from "@/lib/calendar/types";
import { getLastDay, getWeekState } from "@/lib/calendar/weeks";
import { formatDate, formatDateRange } from "@/lib/i18n/dateFormats";

interface WeekDetailsProps {
  block: Block;
  today: Date;
  onOpenMonth: (monthIndex: number) => void;
  onClose: () => void;
}

/** Dates, position and status of one week, with a way to its month. */
export function WeekDetails({ block, today, onOpenMonth, onClose }: WeekDetailsProps) {
  const t = useTranslations("week");
  const tYear = useTranslations("year");
  const locale = useLocale();
  const { getPosition } = useCycleText();

  const state = getWeekState(block, today);
  const lastDay = getLastDay(block);
  const month = state === "current" ? today : block.start;
  const status = {
    past: () => t("ended", { days: differenceInCalendarDays(today, lastDay) }),
    current: () => t("daysLeft", { days: differenceInCalendarDays(lastDay, today) }),
    future: () => t("starts", { days: differenceInCalendarDays(block.start, today) }),
  }[state]();

  return (
    <div className="week-details">
      <button type="button" className="icon-button" aria-label={t("close")} onClick={onClose}>
        <CloseIcon />
      </button>
      <h3>{formatDateRange(block.start, lastDay, locale, { withYear: true })}</h3>
      <p>
        <i className={`shape shape-${block.type}`} /> {t(block.type)}
      </p>
      <p>{getPosition(block)}</p>
      <p>{status}</p>
      <div className="popover-actions">
        <button type="button" className="button button-solid" onClick={() => onOpenMonth(month.getMonth())}>
          {tYear("openMonth", { month: formatDate(month, "LLLL", locale) })}
        </button>
      </div>
    </div>
  );
}
