"use client";

import { ViewTransition, type CSSProperties } from "react";
import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { getCycleMonday } from "@/lib/calendar/selection";
import { getCycleRange, getLastDay, getWeekState, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { formatDateRange, splitRange } from "@/lib/i18n/dateFormats";
import { CycleDates } from "./CycleHead";
import { getMainMonths, MonthNames } from "./MonthNames";
import { NameField } from "./NameField";

interface YearViewProps {
  year: number;
  today: Date;
  cycles: Cycle[];
  selected?: number;
  workWeeks: number;
  restWeeks: number;
  onSelect: (cycleNumber: number) => void;
  onOpenCycle: (cycleNumber: number) => void;
}

const place = (offset: number, days = 0) => ({ "--offset": offset, "--days": days }) as CSSProperties;

/** The dates of a rest week on two lines, because its column is narrow. */
function RestDates({ cycle }: { cycle: Cycle }) {
  const t = useTranslations("cycle");
  const locale = useLocale();
  const rest = cycle.weeks.filter(({ type }) => type === "rest");
  if (rest.length === 0) return null;

  const [first, last] = [rest[0].start, getLastDay(rest[rest.length - 1])];
  const isOneMonth = first.getMonth() === last.getMonth();
  const renderLines = (short: boolean) =>
    splitRange(formatDateRange(first, last, locale, { short })).map((line) => <span key={line}>{line}</span>);

  return (
    <div className="year-rest">
      <span className="sr-only">{t("rest", { range: formatDateRange(first, last, locale) })}</span>
      <span className="year-rest-long" aria-hidden="true">{renderLines(!isOneMonth)}</span>
      <span className="year-rest-short" aria-hidden="true">{renderLines(true)}</span>
    </div>
  );
}

/** The whole year: two cycles side by side, so that their rest weeks line up as columns. */
export function YearView({ year, today, cycles, selected, workWeeks, restWeeks, onSelect, onOpenCycle }: YearViewProps) {
  const t = useTranslations("year");
  const tCycle = useTranslations("cycle");
  const mainMonths = getMainMonths(cycles);
  const workDays = workWeeks * 7;

  const renderKey = (isRepeated: boolean) => (
    <div className="year-key-part" aria-hidden={isRepeated || undefined}>
      <span>{t("work", { count: workWeeks })}</span>
      <span className="year-key-rest">{t("rest")}</span>
    </div>
  );

  return (
    <div className="year" style={{ "--weeks": workWeeks + restWeeks, "--rest-weeks": restWeeks } as CSSProperties}>
      <div className="year-key">
        {renderKey(false)}
        {renderKey(true)}
      </div>
      <ol className="year-cycles" aria-label={t("cycles", { year })}>
        {cycles.map((cycle) => {
          const { cycleNumber, weeks } = cycle;
          const monday = getCycleMonday(cycle);
          const isCurrent = weeks.some((week) => getWeekState(week, today) === "current");
          const isOver = isCycleOver(cycle, today);
          const hasRest = weeks.some(({ type }) => type === "rest");
          const [, last] = getCycleRange(cycle);
          const daysToToday = differenceInCalendarDays(today, monday);
          return (
            <ViewTransition key={`${year}-${cycleNumber}`} name={`cycle-${cycleNumber}`} share="cycle-fold" default="none">
              <li
                className="year-cycle"
                data-cycle={cycleNumber}
                data-state={isCurrent ? "current" : isOver ? "past" : undefined}
                data-selected={cycleNumber === selected || undefined}
              >
                <h2 className="sr-only">
                  {tCycle("name", { number: cycleNumber })}
                  {isCurrent && `. ${t("today")}`}
                  {isOver && `. ${t("done")}`}
                </h2>
                <MonthNames cycle={cycle} workDays={workDays} cycleDays={workDays + restWeeks * 7} mainMonths={mainMonths.get(cycleNumber)} />
                <div className="year-weeks" aria-hidden="true">
                  {weeks
                    .filter(({ type }) => type === "work")
                    .map((week) => (
                      <i
                        key={week.weekInCycle}
                        style={place(differenceInCalendarDays(week.start, monday), differenceInCalendarDays(week.end, week.start))}
                      />
                    ))}
                  {!hasRest && (
                    <span className="year-end" style={place(differenceInCalendarDays(last, monday) + 1)}>
                      {t("end")}
                    </span>
                  )}
                </div>
                {isCurrent && (
                  <i className="year-today" aria-hidden="true" data-late={daysToToday >= workDays - 7 || undefined} style={place(daysToToday + 0.5)}>
                    <b>{t("today")}</b>
                  </i>
                )}
                <div className="year-body">
                  <NameField cycleNumber={cycleNumber} isOver={isOver} onSelect={() => onSelect(cycleNumber)} />
                  <CycleDates cycle={cycle} onOpen={() => onOpenCycle(cycleNumber)} />
                </div>
                <RestDates cycle={cycle} />
              </li>
            </ViewTransition>
          );
        })}
      </ol>
    </div>
  );
}
