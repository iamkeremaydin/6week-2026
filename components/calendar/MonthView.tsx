"use client";

import { ViewTransition } from "react";
import { addDays, addMonths, isSameDay, isSameMonth, startOfWeek } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block } from "@/lib/calendar/types";
import { countDays, isShown, type Cycle, type WeekFilter } from "@/lib/calendar/weeks";
import { formatDate, formatMonthYear, getShortWeekdayNames } from "@/lib/i18n/dateFormats";
import { CycleHead } from "./CycleHead";
import { EmptyState } from "./EmptyState";

interface MonthViewProps {
  year: number;
  /** 0-11 */
  monthIndex: number;
  today: Date;
  cycles: Cycle[];
  selected: number;
  filter: WeekFilter;
  onResetFilter: () => void;
  onSelect: (cycleNumber: number) => void;
  onOpenCycle: (cycleNumber: number) => void;
  onOpenMonth: (monthIndex: number) => void;
}

/** One month: beside each cycle its weeks, as rows of days. */
export function MonthView({
  year,
  monthIndex,
  today,
  cycles,
  selected,
  filter,
  onResetFilter,
  onSelect,
  onOpenCycle,
  onOpenMonth,
}: MonthViewProps) {
  const t = useTranslations("month");
  const tWeek = useTranslations("week");
  const tEmpty = useTranslations("empty");
  const locale = useLocale();
  const { getCycleOption, getSplit } = useCycleText();

  const month = new Date(year, monthIndex, 1);
  const end = addMonths(month, 1);
  const groups = cycles
    .map((cycle) => ({ cycle, weeks: cycle.weeks.filter((week) => week.start < end && week.end > month) }))
    .filter(({ weeks }) => weeks.length > 0);

  // The next matching week after this month, or else the last one before it
  const matches = cycles.flatMap(({ weeks }) => weeks).filter((week) => isShown(week, filter));
  const closestMatch = matches.find((week) => week.start > month) ?? matches.at(-1);
  const hasMatch = groups.some(({ weeks }) => weeks.some((week) => isShown(week, filter)));

  const renderWeek = (week: Block) => {
    const monday = startOfWeek(week.start, { weekStartsOn: 1 });
    const isRest = week.type === "rest";
    return (
      <div
        key={week.start.getTime()}
        role="row"
        className="month-row month-week"
        data-type={week.type}
        data-dimmed={!isShown(week, filter) || undefined}
      >
        <span role="rowheader" className="week-label">
          {isRest ? tWeek("rest") : tWeek("number", { week: week.weekInCycle })}
        </span>
        {Array.from({ length: 7 }, (_, index) => {
          const day = addDays(monday, index);
          // Days of the months and years around this one keep their place, but do not count here
          const isCounted = isSameMonth(day, month) && day >= week.start && day < week.end;
          return (
            <span
              key={index}
              role="cell"
              className="day"
              aria-current={isSameDay(day, today) && isCounted ? "date" : undefined}
              data-today={(isSameDay(day, today) && isCounted) || undefined}
              data-past={day < today || undefined}
            >
              {isCounted && day.getDate()}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <>
      {!hasMatch && (
        <EmptyState message={tEmpty("month", { month: formatMonthYear(month, locale) })} onResetFilter={onResetFilter}>
          {closestMatch && (
            <button type="button" className="quiet-button" onClick={() => onOpenMonth(closestMatch.start.getMonth())}>
              {t("open", { month: formatDate(closestMatch.start, "LLLL", locale) })}
            </button>
          )}
        </EmptyState>
      )}
      <div role="table" aria-label={formatMonthYear(month, locale)}>
        <div role="rowgroup" className="month-key">
          <div role="row" className="month-row">
            <span role="columnheader">
              <span className="sr-only">{tWeek("week")}</span>
            </span>
            {getShortWeekdayNames(locale).map((day) => (
              <span key={day} role="columnheader">
                {day}
              </span>
            ))}
          </div>
        </div>
        {groups.map(({ cycle, weeks }) => {
          const { cycleNumber } = cycle;
          const isSelected = cycleNumber === selected;
          return (
            <ViewTransition
              key={cycleNumber}
              name={isSelected ? `cycle-${cycleNumber}` : undefined}
              share="cycle-fold"
              default="none"
            >
              <div
                role="rowgroup"
                aria-label={getCycleOption(cycleNumber)}
                className="cycle-group"
                data-cycle={cycleNumber}
                data-selected={isSelected || undefined}
              >
                <div role="row" className="cycle-group-head">
                  <div role="rowheader" aria-colspan={8}>
                    <CycleHead
                      cycle={cycle}
                      today={today}
                      onOpen={() => onOpenCycle(cycleNumber)}
                      onSelect={() => onSelect(cycleNumber)}
                    >
                      <span className="month-share">
                        {t("share", { month: formatDate(month, "LLLL", locale), split: getSplit(countDays(cycle.weeks, month)) })}
                      </span>
                    </CycleHead>
                  </div>
                </div>
                <div role="presentation" className="cycle-group-weeks">
                  {weeks.map(renderWeek)}
                </div>
              </div>
            </ViewTransition>
          );
        })}
      </div>
    </>
  );
}
