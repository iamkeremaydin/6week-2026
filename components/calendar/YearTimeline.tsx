"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { addDays, isSameDay } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { Popover } from "@/components/Popover";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block, FilterOptions } from "@/lib/calendar/types";
import { getLastDay, getWeekState, groupByCycle, matchesFilter, type Cycle } from "@/lib/calendar/weeks";
import { formatDate, formatDateRange, formatShortMonth } from "@/lib/i18n/dateFormats";
import { prefersReducedMotion } from "@/lib/motion";
import { CycleName } from "./CycleName";
import { CycleOverview } from "./CycleOverview";
import { EmptyState } from "./EmptyState";
import { NamingHint } from "./NamingHint";
import { WeekDetails } from "./WeekDetails";

interface YearTimelineProps {
  year: number;
  today: Date;
  blocks: Block[];
  filterOptions: FilterOptions;
  onResetFilter: () => void;
  onOpenMonth: (monthIndex: number) => void;
  onYearChange?: (year: number) => void;
  nextYearRest?: Block;
}

/** Day and month in the order of the language. The month is shown where it helps. */
function WeekDate({ date, showMonth }: { date: Date; showMonth: boolean }) {
  const locale = useLocale();
  const day = <b>{date.getDate()}</b>;
  const month = showMonth && <span className="week-month">{formatShortMonth(date, locale)}</span>;
  return locale === "tr" ? <>{day} {month}</> : <>{month} {day}</>;
}

/** Seven marks for the days of the current week. */
function DayMarks({ block, today }: { block: Block; today: Date }) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(block.start, index)).filter((day) => day < block.end);
  return (
    <span className="day-marks" aria-hidden="true">
      {days.map((day) => (
        <i key={day.getTime()} data-day={isSameDay(day, today) ? "today" : day < today ? "past" : "future"} />
      ))}
    </span>
  );
}

/**
 * The year as rows of seven weeks, one row per cycle. The last place is always rest.
 * On phones each cycle is a row of shapes that opens its weeks, so that the whole year fits the first screen.
 */
export function YearTimeline({
  year,
  today,
  blocks,
  filterOptions,
  onResetFilter,
  onOpenMonth,
  onYearChange,
  nextYearRest,
}: YearTimelineProps) {
  const t = useTranslations("year");
  const tWeek = useTranslations("week");
  const tEmpty = useTranslations("empty");
  const locale = useLocale();
  const { getCycleTitle, getPosition } = useCycleText();
  const listId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  // Phones only: wider screens always show the weeks
  const [openCycle, setOpenCycle] = useState<number | null>(null);
  const [details, setDetails] = useState<{ block: Block; anchor: HTMLElement } | null>(null);
  const [litMonth, setLitMonth] = useState<number | null>(null);
  // The one week per cycle that the Tab key reaches; arrow keys move between weeks
  const [tabStops, setTabStops] = useState<Record<number, number>>({});

  const cycles = groupByCycle(blocks);
  // Work weeks have a column each; all rest weeks of a cycle share the last one
  const workWeeks = Math.max(1, ...blocks.filter(({ type }) => type === "work").map(({ weekInCycle }) => weekInCycle));
  const isMatch = (block: Block) => matchesFilter(block, filterOptions);
  const currentCycle = cycles.find(({ weeks }) => weeks.some((week) => getWeekState(week, today) === "current"));

  // The opened weeks may lie behind the view switch at the bottom of the screen
  useEffect(() => {
    if (openCycle !== null) {
      listRef.current
        ?.querySelector(".cycle[data-open]")
        ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" });
    }
  }, [openCycle]);

  const getTabStop = ({ cycleNumber, weeks }: Cycle) => {
    const enabled = weeks.filter(isMatch);
    const chosen =
      enabled.find((week) => week.weekInCycle === tabStops[cycleNumber]) ??
      enabled.find((week) => getWeekState(week, today) === "current") ??
      enabled[0];
    return chosen?.weekInCycle;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const grid = event.currentTarget;
    const current = (event.target as HTMLElement).closest<HTMLElement>("[data-week-number]");
    if (!current) return;

    const all = [...grid.querySelectorAll<HTMLButtonElement>("button[data-week-number]:enabled")];
    const index = all.findIndex((week) => week === current);
    const inRow = all.filter((week) => week.dataset.cycle === current.dataset.cycle);
    const inColumn = all.filter((week) => week.dataset.weekNumber === current.dataset.weekNumber);
    const candidates = {
      ArrowRight: all.slice(index + 1),
      ArrowLeft: all.slice(0, index).reverse(),
      ArrowDown: inColumn.slice(inColumn.indexOf(current as HTMLButtonElement) + 1),
      ArrowUp: inColumn.slice(0, inColumn.indexOf(current as HTMLButtonElement)).reverse(),
      Home: inRow,
      End: [...inRow].reverse(),
    }[event.key];
    if (!candidates) return;

    event.preventDefault();
    // Weeks of a closed cycle cannot take the focus, so the first one that does is the next visible week
    candidates.some((week) => {
      week.focus();
      return document.activeElement === week;
    });
  };

  const renderWeek = (block: Block, index: number, weeks: Block[]) => {
    const state = getWeekState(block, today);
    const previous = weeks[index - 1];
    const next = weeks[index + 1];
    const matches = isMatch(block);
    const isNewMonth = !previous || previous.start.getMonth() !== block.start.getMonth();

    return (
      <button
        key={block.weekInCycle}
        type="button"
        className="week"
        disabled={!matches}
        tabIndex={getTabStop({ cycleNumber: block.cycleNumber, weeks }) === block.weekInCycle ? 0 : -1}
        aria-current={state === "current" ? "date" : undefined}
        aria-haspopup="dialog"
        data-type={block.type}
        data-state={state}
        data-cycle={block.cycleNumber}
        data-week-number={block.type === "rest" ? 7 : block.weekInCycle}
        data-run-start={!previous || getWeekState(previous, today) !== state || undefined}
        data-run-end={!next || next.type !== block.type || getWeekState(next, today) !== state || undefined}
        data-new-month={isNewMonth || undefined}
        data-lit={(litMonth !== null && [block.start, getLastDay(block)].some((day) => day.getMonth() === litMonth)) || undefined}
        onFocus={() => setTabStops((stops) => ({ ...stops, [block.cycleNumber]: block.weekInCycle }))}
        onClick={(event) => setDetails(details?.block === block ? null : { block, anchor: event.currentTarget })}
      >
        <WeekDate date={block.start} showMonth={isNewMonth || block.type === "rest"} />{" "}
        <span className="sr-only">
          {tWeek("details", {
            type: block.type,
            range: formatDateRange(block.start, getLastDay(block), locale),
            position: getPosition(block),
            state,
          })}
        </span>
        {state === "current" && <span className="week-today" aria-hidden="true">{t("today")}</span>}
        {state === "current" && <DayMarks block={block} today={today} />}
      </button>
    );
  };

  return (
    <div className="year-view" style={{ "--work-weeks": workWeeks } as CSSProperties}>
      <h2 className="sr-only" tabIndex={-1}>
        {t("heading", { year })}
      </h2>

      {!blocks.some(isMatch) && (
        <EmptyState message={tEmpty("year", { year })} onResetFilter={onResetFilter} />
      )}

      <div className="week-heads" aria-hidden="true">
        {Array.from({ length: workWeeks }, (_, index) => index + 1).map((week) => (
          <span key={week} data-week-number={week}>
            {tWeek("number", { week })}
          </span>
        ))}
        <span>{t("restColumn")}</span>
      </div>

      <div className="overview-heads" aria-hidden="true">
        <span>{t("workColumn")}</span>
        <span>{t("restColumn")}</span>
      </div>

      <ol ref={listRef} className="cycles" onKeyDown={handleKeyDown}>
        {cycles.map((cycle, index) => {
          const { cycleNumber, weeks } = cycle;
          const isLast = index === cycles.length - 1;
          const isCutOff = isLast && !weeks.some((week) => week.type === "rest");
          return (
            <li
              key={cycleNumber}
              className="cycle"
              data-current={cycle === currentCycle || undefined}
              data-open={openCycle === cycleNumber || undefined}
              style={{ "--index": index } as CSSProperties}
            >
              <CycleOverview
                cycle={cycle}
                today={today}
                isCurrent={cycle === currentCycle}
                isCutOff={isCutOff}
                isMatch={isMatch}
                isOpen={openCycle === cycleNumber}
                controls={`${listId}-${cycleNumber}`}
                onToggle={() => setOpenCycle(openCycle === cycleNumber ? null : cycleNumber)}
              />
              <div id={`${listId}-${cycleNumber}`} className="cycle-body">
                <CycleName cycleNumber={cycleNumber} weeks={weeks} />
                <div role="group" aria-label={getCycleTitle(cycleNumber)} className="weeks">
                  {weeks.map(renderWeek)}
                  {isCutOff && nextYearRest && (
                    <button
                      type="button"
                      className="next-year"
                      style={{ gridColumnStart: weeks.length + 1 }}
                      disabled={!onYearChange}
                      onClick={() => onYearChange?.(year + 1)}
                    >
                      <span>{t("nextYearRest", { year: year + 1 })}</span>{" "}
                      <span className="week" data-type="rest" data-state="next-year" data-week-number={7}>
                        <WeekDate date={nextYearRest.start} showMonth />
                      </span>
                      <span className="sr-only">
                        {t("nextYearRestDates", {
                          range: formatDateRange(nextYearRest.start, getLastDay(nextYearRest), locale),
                          year: year + 1,
                        })}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="months" role="group" aria-label={t("months")}>
        {Array.from({ length: 12 }, (_, monthIndex) => {
          const month = new Date(year, monthIndex, 1);
          return (
            <button
              key={monthIndex}
              type="button"
              onClick={() => onOpenMonth(monthIndex)}
              onMouseEnter={() => setLitMonth(monthIndex)}
              onMouseLeave={() => setLitMonth(null)}
              onFocus={() => setLitMonth(monthIndex)}
              onBlur={() => setLitMonth(null)}
            >
              {/* The visible text is part of the name, so that voice control finds the button by it */}
              {formatShortMonth(month, locale)}
              <span className="sr-only">, {t("openMonth", { month: formatDate(month, "LLLL", locale) })}</span>
            </button>
          );
        })}
      </div>

      <NamingHint />

      {details && (
        <Popover
          key={details.block.start.getTime()}
          label={getPosition(details.block)}
          anchor={details.anchor}
          onClose={() => setDetails(null)}
        >
          <WeekDetails
            block={details.block}
            today={today}
            onOpenMonth={onOpenMonth}
            onClose={() => {
              setDetails(null);
              details.anchor.focus();
            }}
          />
        </Popover>
      )}
    </div>
  );
}
