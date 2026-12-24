"use client";

import { useId, useState, type CSSProperties, type KeyboardEvent } from "react";
import { addDays, isSameDay } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { Popover } from "@/components/Popover";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block, FilterOptions } from "@/lib/calendar/types";
import { getLastDay, getWeekState, groupByCycle, matchesFilter, type Cycle } from "@/lib/calendar/weeks";
import { formatDate, formatDateRange, formatShortMonth } from "@/lib/i18n/dateFormats";
import { CycleName } from "./CycleName";
import { EmptyState } from "./EmptyState";
import { NamingHint } from "./NamingHint";
import { WeekDetails } from "./WeekDetails";

/** One past cycle is as quick to scan as the button that would hide it. */
const MIN_FOLDED_CYCLES = 2;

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

/** Past cycles as small squares and dots. */
function PastMiniature({ cycles, workWeeks }: { cycles: Cycle[]; workWeeks: number }) {
  const width = workWeeks * 7 + 6;
  return (
    <svg width={width} height={cycles.length * 6} viewBox={`0 0 ${width} ${cycles.length * 6}`} fill="currentColor" aria-hidden="true">
      {cycles.map(({ cycleNumber, weeks }, row) =>
        weeks.map(({ type, weekInCycle }) =>
          type === "rest" ? (
            <circle key={`${cycleNumber}-${weekInCycle}`} cx={width - 4} cy={row * 6 + 2} r="2.25" />
          ) : (
            <rect key={`${cycleNumber}-${weekInCycle}`} x={(weekInCycle - 1) * 7} y={row * 6} width="5.5" height="4" />
          )
        )
      )}
    </svg>
  );
}

/**
 * The year as rows of seven weeks, one row per cycle. The last column is always rest.
 * On phones, past cycles fold away so that the current week is on the first screen.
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
  const [showPast, setShowPast] = useState(false);
  const [details, setDetails] = useState<{ block: Block; anchor: HTMLElement } | null>(null);
  const [litMonth, setLitMonth] = useState<number | null>(null);
  // The one week per cycle that the Tab key reaches; arrow keys move between weeks
  const [tabStops, setTabStops] = useState<Record<number, number>>({});

  const cycles = groupByCycle(blocks);
  // Work weeks have a column each; all rest weeks of a cycle share the last one
  const workWeeks = Math.max(1, ...blocks.filter(({ type }) => type === "work").map(({ weekInCycle }) => weekInCycle));
  const isMatch = (block: Block) => matchesFilter(block, filterOptions);
  const isPastCycle = ({ weeks }: Cycle) => weeks.every((week) => getWeekState(week, today) === "past");
  const pastCycles = cycles.filter(isPastCycle);
  const canFold = pastCycles.length >= MIN_FOLDED_CYCLES && pastCycles.length < cycles.length;
  const isFilterInPast = pastCycles.some(({ cycleNumber }) => cycleNumber === filterOptions.cycleNumber);
  const isFolded = canFold && !showPast && !isFilterInPast;
  const currentCycle = cycles.find(({ weeks }) => weeks.some((week) => getWeekState(week, today) === "current"));
  const hintCycle = currentCycle ?? cycles[0];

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
    // Folded weeks cannot take the focus, so the first one that does is the next visible week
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
            <span className="long">{tWeek("number", { week })}</span>
            <span className="short">{week}</span>
          </span>
        ))}
        <span>{t("restColumn")}</span>
      </div>

      {canFold && (
        <button
          type="button"
          className="past-toggle"
          aria-expanded={!isFolded}
          aria-controls={listId}
          onClick={() => {
            // A filter on a past cycle keeps it open, so hiding the past also clears that filter
            if (isFilterInPast) onResetFilter();
            setShowPast(isFolded);
          }}
        >
          <PastMiniature cycles={pastCycles} workWeeks={workWeeks} />
          {isFolded ? t("showPast", { count: pastCycles.length }) : t("hidePast")}
          <ChevronIcon direction={isFolded ? "down" : "up"} />
        </button>
      )}

      <ol id={listId} className="cycles" onKeyDown={handleKeyDown}>
        {cycles.map((cycle, index) => {
          const { cycleNumber, weeks } = cycle;
          const isLast = index === cycles.length - 1;
          const isCutOff = isLast && !weeks.some((week) => week.type === "rest");
          return (
            <li
              key={cycleNumber}
              className="cycle"
              data-current={cycle === currentCycle || undefined}
              data-folded={(isFolded && isPastCycle(cycle)) || undefined}
            >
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
              {cycle === hintCycle && <NamingHint />}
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
