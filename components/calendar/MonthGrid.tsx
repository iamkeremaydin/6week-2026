"use client";

import { addDays, eachWeekOfInterval, endOfMonth, isSameDay, isSameMonth, startOfMonth } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { useCycleText } from "@/hooks/useCycleText";
import { getBlockForDate } from "@/lib/calendar/cycle-logic";
import type { Block, FilterOptions } from "@/lib/calendar/types";
import { getCycleRange, getLastDay, getSharesOfMonth, getWeekState, groupByCycle, isCycleOver, matchesFilter } from "@/lib/calendar/weeks";
import {
  formatDate,
  formatDateRange,
  formatMonthYear,
  formatShortMonth,
  getShortWeekdayNames,
} from "@/lib/i18n/dateFormats";
import { EmptyState } from "./EmptyState";
import { GoalField } from "./GoalField";
import { Shares } from "./Shares";

interface MonthGridProps {
  year: number;
  /** 0-11 */
  monthIndex: number;
  today: Date;
  blocks: Block[];
  filterOptions: FilterOptions;
  onResetFilter: () => void;
  onMonthChange: (monthIndex: number) => void;
}

/**
 * One month: how it is shared between the goals, then one band per goal with a row for each week.
 * Work is a rectangle, rest a pill inside the band of its goal.
 */
export function MonthGrid({
  year,
  monthIndex,
  today,
  blocks,
  filterOptions,
  onResetFilter,
  onMonthChange,
}: MonthGridProps) {
  const t = useTranslations("month");
  const tWeek = useTranslations("week");
  const tCycle = useTranslations("cycle");
  const tEmpty = useTranslations("empty");
  const locale = useLocale();
  const { getCycleTitle, getCycleOption, getPosition, getSplit } = useCycleText();

  const month = new Date(year, monthIndex, 1);
  const weeks = eachWeekOfInterval({ start: startOfMonth(month), end: endOfMonth(month) }, { weekStartsOn: 1 }).flatMap(
    (monday) => {
      const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
      // Weeks at New Year belong to two years; only the days of the displayed one are part of its cycles
      const block = days.map((day) => getBlockForDate(day, blocks)).find(Boolean);
      return block ? [{ monday, days, block }] : [];
    }
  );
  const goals = groupByCycle(blocks)
    .map((cycle) => ({ cycle, rows: weeks.filter(({ block }) => block.cycleNumber === cycle.cycleNumber) }))
    .filter(({ rows }) => rows.length > 0);

  const isMatch = (block: Block) => matchesFilter(block, filterOptions);
  const hasMatch = weeks.some(({ block }) => isMatch(block));
  // The next matching week after this month, or else the last one before it
  const matches = blocks.filter(isMatch);
  const closestMatch = matches.find((block) => block.start > month) ?? matches.at(-1);

  const renderWeek = ({ monday, days, block }: (typeof weeks)[number]) => (
    <div
      key={monday.getTime()}
      role="row"
      className="month-row month-week"
      data-type={block.type}
      data-state={getWeekState(block, today)}
      data-dimmed={!isMatch(block) || undefined}
    >
      <span role="rowheader" className="month-label">
        <span aria-hidden="true">
          {block.type === "rest" ? tWeek("rest") : tWeek("number", { week: block.weekInCycle })}
        </span>
        <span className="sr-only">{getPosition(block)}</span>
      </span>
      {days.map((day, dayIndex) => {
        const isInWeek = day >= block.start && day < block.end;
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
          >
            <b>{day.getDate()}</b>
            {isToday && <small>{t("today")}</small>}
            {!isToday && showMonth && <small>{formatShortMonth(day, locale)}</small>}
          </span>
        );
      })}
    </div>
  );

  return (
    <div>
      <Shares
        of="month"
        label={t("shares", { month: formatMonthYear(month, locale) })}
        shares={getSharesOfMonth(blocks, month).map(({ cycleNumber, ...days }) => ({
          ...days,
          key: cycleNumber,
          title: getCycleTitle(cycleNumber),
          // Names the month, because the same goal has other days outside it
          text: t("share", { split: getSplit(days), month: formatDate(month, "LLLL", locale) }),
        }))}
      />

      {!hasMatch && (
        <EmptyState
          message={tEmpty("month", { month: formatMonthYear(month, locale) })}
          onResetFilter={onResetFilter}
        >
          {closestMatch && (
            <button
              type="button"
              className="button button-solid"
              onClick={() => onMonthChange(closestMatch.start.getMonth())}
            >
              {t("open", { month: formatDate(closestMatch.start, "LLLL", locale) })}
            </button>
          )}
        </EmptyState>
      )}

      <div role="table" aria-label={formatMonthYear(month, locale)} className="month-table">
        <div role="rowgroup">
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
        </div>

        {goals.map(({ cycle, rows }) => {
          const { cycleNumber } = cycle;
          const dimmed = rows.filter(({ block }) => !isMatch(block)).length;
          // The work decides, so that a band in its rest week already steps back behind the pill
          const work = rows.filter(({ block }) => block.type === "work");
          // A band that goes on names the rest week that this month does not show
          const rest = cycle.weeks.find(({ type }) => type === "rest");
          const restLater = rest && rest.start > rows[rows.length - 1].block.start ? rest : undefined;
          const span = tCycle("span", { number: cycleNumber, range: formatDateRange(...getCycleRange(cycle), locale) });
          const isPast = (work.length > 0 ? work : rows).every(({ block }) => getWeekState(block, today) === "past");
          return (
            <div
              key={cycleNumber}
              role="rowgroup"
              aria-label={getCycleOption(cycleNumber)}
              className="month-goal"
              data-state={isPast ? "past" : undefined}
              // A band that goes on in another month is open on that side
              data-starts={rows[0].block === cycle.weeks[0] || undefined}
              data-ends={rows[rows.length - 1].block === cycle.weeks[cycle.weeks.length - 1] || undefined}
              data-filtered={dimmed === 0 ? undefined : dimmed === rows.length ? "out" : "partly"}
            >
              <div role="row">
                <div role="rowheader" aria-colspan={8} className="month-goal-head">
                  <GoalField key={`${year}-${cycleNumber}`} cycleNumber={cycleNumber} isLast isOver={isCycleOver(cycle, today)} />
                  <p>
                    {restLater
                      ? tCycle("spanWithRest", { span, rest: formatDateRange(restLater.start, getLastDay(restLater), locale) })
                      : span}
                  </p>
                </div>
              </div>
              {rows.map(renderWeek)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
