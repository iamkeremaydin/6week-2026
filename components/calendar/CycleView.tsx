"use client";

import { ViewTransition, type CSSProperties } from "react";
import { addDays, isSameDay, startOfWeek } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import type { Block } from "@/lib/calendar/types";
import { getLastDay, getWeekState, type Cycle } from "@/lib/calendar/weeks";
import { formatShortMonth, formatDateRange, getShortWeekdayNames } from "@/lib/i18n/dateFormats";
import { MonthNames } from "./MonthNames";

interface CycleViewProps {
  today: Date;
  cycle: Cycle;
  workWeeks: number;
  restWeeks: number;
  onOpenWeek: (week: Block) => void;
}

/** One cycle: its weeks from left to right, their days downwards, rest last. On phones a list of weeks. */
export function CycleView({ today, cycle, workWeeks, restWeeks, onOpenWeek }: CycleViewProps) {
  const t = useTranslations("week");
  const tCycle = useTranslations("cycle");
  const locale = useLocale();
  const { cycleNumber, weeks } = cycle;

  return (
    <ViewTransition name={`cycle-${cycleNumber}`} share="cycle-fold" default="none">
      <div className="board" data-cycle={cycleNumber} style={{ "--weeks": workWeeks + restWeeks } as CSSProperties}>
        <MonthNames cycle={cycle} workDays={workWeeks * 7} cycleDays={(workWeeks + restWeeks) * 7} />
        <div className="board-days" aria-hidden="true">
          {getShortWeekdayNames(locale).map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <ol className="board-weeks" aria-label={tCycle("weeks", { number: cycleNumber })}>
          {weeks.map((week) => {
            const isRest = week.type === "rest";
            const state = getWeekState(week, today);
            const monday = startOfWeek(week.start, { weekStartsOn: 1 });
            const range = formatDateRange(week.start, getLastDay(week), locale);
            const label = isRest ? t("rest") : t("number", { week: week.weekInCycle });
            return (
              <li
                key={week.weekInCycle}
                className="board-week"
                style={{ gridColumn: week.weekInCycle }}
                data-type={week.type}
                data-state={state}
                aria-current={state === "current" ? "date" : undefined}
              >
                <button type="button" onClick={() => onOpenWeek(week)}>
                  <span className="sr-only">
                    {label}, {range}. {t("showInMonth")}
                  </span>
                  <span className="board-label" aria-hidden="true">
                    {label}
                  </span>
                  <span className="board-dates" aria-hidden="true">
                    {range}
                  </span>
                  {state === "current" && (
                    <b className="board-current" aria-hidden="true">
                      {t("current")}
                    </b>
                  )}
                  {Array.from({ length: 7 }, (_, index) => {
                    const day = addDays(monday, index);
                    if (day < week.start || day >= week.end) return <span key={index} />;
                    return (
                      <span
                        key={index}
                        className="day"
                        aria-hidden="true"
                        data-today={isSameDay(day, today) || undefined}
                        data-past={day < today || undefined}
                      >
                        {day.getDate()}
                        {day.getDate() === 1 && <small>{formatShortMonth(day, locale)}</small>}
                      </span>
                    );
                  })}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </ViewTransition>
  );
}
