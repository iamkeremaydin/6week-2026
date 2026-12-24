"use client";

import { addDays, addMonths, eachWeekOfInterval, endOfMonth, isSameDay, isSameMonth, startOfMonth } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import { getBlockForDate } from "@/lib/calendar/cycle-logic";
import type { Block, FilterOptions } from "@/lib/calendar/types";
import { getLastDay, matchesFilter } from "@/lib/calendar/weeks";
import { isSupportedYear } from "@/lib/calendar/years";
import {
  formatDate,
  formatMonthYear,
  formatShortMonth,
  getShortWeekdayNames,
} from "@/lib/i18n/dateFormats";
import { EmptyState } from "./EmptyState";

interface MonthGridProps {
  year: number;
  /** 0-11 */
  monthIndex: number;
  today: Date;
  blocks: Block[];
  filterOptions: FilterOptions;
  onResetFilter: () => void;
  onMonthChange: (monthIndex: number, year: number) => void;
  onYearChange?: (year: number) => void;
}

/**
 * One month, one row per week: a rectangle for work, a pill on a yellow band for rest.
 * Each cycle is named once, at its first week in the month.
 */
export function MonthGrid({
  year,
  monthIndex,
  today,
  blocks,
  filterOptions,
  onResetFilter,
  onMonthChange,
  onYearChange,
}: MonthGridProps) {
  const t = useTranslations("month");
  const tWeek = useTranslations("week");
  const tEmpty = useTranslations("empty");
  const tYear = useTranslations("year");
  const locale = useLocale();
  const { getCycleTitle, getPosition } = useCycleText();

  const month = new Date(year, monthIndex, 1);
  const weeks = eachWeekOfInterval({ start: startOfMonth(month), end: endOfMonth(month) }, { weekStartsOn: 1 }).map(
    (monday) => {
      const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
      // Weeks at New Year belong to two years; only the days of the displayed one are part of its cycles
      const block = days.map((day) => getBlockForDate(day, blocks)).find(Boolean);
      return { monday, days, block };
    }
  );

  const isMatch = (block?: Block) => block !== undefined && matchesFilter(block, filterOptions);
  const hasMatch = weeks.some(({ block }) => isMatch(block));
  // The next matching week after this month, or else the last one before it
  const matches = blocks.filter(isMatch);
  const closestMatch = matches.find((block) => block.start > month) ?? matches.at(-1);

  const renderMonthButton = (offset: -1 | 1) => {
    const target = addMonths(month, offset);
    const isReachable = target.getFullYear() === year || (onYearChange !== undefined && isSupportedYear(target.getFullYear()));
    return (
      <button
        type="button"
        className="button"
        disabled={!isReachable}
        aria-label={t(offset === -1 ? "previous" : "next", { month: formatMonthYear(target, locale) })}
        onClick={() => onMonthChange(target.getMonth(), target.getFullYear())}
      >
        {offset === -1 && <ChevronIcon direction="left" />}
        <span className="long">{formatDate(target, "LLLL", locale)}</span>
        {offset === 1 && <ChevronIcon direction="right" />}
      </button>
    );
  };

  return (
    <div className="month-view">
      <div className="month-head">
        <h2 tabIndex={-1} aria-live="polite">
          {formatMonthYear(month, locale)}
        </h2>
        {renderMonthButton(-1)}
        {renderMonthButton(1)}
      </div>

      {!hasMatch && (
        <EmptyState
          message={tEmpty("month", { month: formatMonthYear(month, locale) })}
          onResetFilter={onResetFilter}
        >
          {closestMatch && (
            <button
              type="button"
              className="button button-solid"
              onClick={() => onMonthChange(closestMatch.start.getMonth(), year)}
            >
              {tYear("openMonth", { month: formatDate(closestMatch.start, "LLLL", locale) })}
            </button>
          )}
        </EmptyState>
      )}

      <div role="table" aria-label={formatMonthYear(month, locale)} className="month-table">
        <div role="row" className="month-row month-days">
          <span role="columnheader">
            <span className="sr-only">{t("week")}</span>
          </span>
          {getShortWeekdayNames(locale).map((day) => (
            <span key={day} role="columnheader">
              {day}
            </span>
          ))}
        </div>

        {weeks.map(({ monday, days, block }, index) => {
          const isNewCycle = block !== undefined && weeks[index - 1]?.block?.cycleNumber !== block.cycleNumber;
          return (
            <div
              key={monday.getTime()}
              role="row"
              className="month-row"
              data-type={block?.type}
              data-dimmed={!isMatch(block) || undefined}
              data-week-number={block && (block.type === "rest" ? 7 : block.weekInCycle)}
            >
              <span role="rowheader" className="month-week">
                {block && (
                  <>
                    {isNewCycle && (
                      <strong aria-hidden="true">{getCycleTitle(block.cycleNumber)}</strong>
                    )}
                    <span aria-hidden="true">
                      {block.type === "rest" ? tWeek("rest") : tWeek("number", { week: block.weekInCycle })}
                    </span>
                    <span className="sr-only">{getPosition(block)}</span>
                  </>
                )}
              </span>
              {days.map((day, dayIndex) => {
                const isInWeek = block !== undefined && day >= block.start && day < block.end;
                const isToday = isSameDay(day, today);
                const showMonth = !isSameMonth(day, month) && (dayIndex === 0 || day.getDate() === 1);
                return (
                  <span
                    key={day.getTime()}
                    role="cell"
                    className="day"
                    aria-current={isToday ? "date" : undefined}
                    data-in-week={isInWeek || undefined}
                    data-past={day < today || undefined}
                    data-outside={!isSameMonth(day, month) || undefined}
                    data-first={(isInWeek && isSameDay(day, block.start)) || undefined}
                    data-last={(isInWeek && isSameDay(day, getLastDay(block))) || undefined}
                  >
                    <b>{day.getDate()}</b>
                    {isToday && <small>{t("today")}</small>}
                    {!isToday && showMonth && <small>{formatShortMonth(day, locale)}</small>}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
