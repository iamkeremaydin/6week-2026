"use client";

import { useLayoutEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import { differenceInCalendarDays, getDaysInMonth } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import type { IntroStep } from "@/hooks/useIntro";
import type { Block } from "@/lib/calendar/types";
import { getCycleRange, getLastDay, getWeekState, groupByCycle, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";
import { formatDate, formatDateRange } from "@/lib/i18n/dateFormats";
import { GoalField } from "./GoalField";
import { NamesNotice } from "./NamesNotice";
import { SkipIntro } from "./SkipIntro";
import { YearDigit } from "./YearDigit";
import { YearStatus } from "./YearStatus";

interface YearPlanProps {
  year: number;
  today: Date;
  blocks: Block[];
  workWeeks: number;
  restWeeks: number;
  introStep: IntroStep | null;
  onSkipIntro: () => void;
  onReplayIntro: () => void;
  /** Leads on to the next year from the end of this one. */
  onPlanYear?: (year: number) => void;
  onOpenCycle: (cycleNumber: number) => void;
  onOpenDays: () => void;
  returnFrom?: ReturnPoint;
}

/** Where the page was scrolled to when the visitor went deeper, and the cycle they come back from, if any. */
export interface ReturnPoint {
  scrollTop: number;
  cycle?: number;
}

/** Where a cycle lies in the digit that it is a part of, in days. Two cycles make up one digit. */
function getPlace(cycles: Cycle[], index: number) {
  const startOf = (cycle: Cycle) => cycle.weeks[0].start;
  const endOf = (cycle: Cycle) => cycle.weeks[cycle.weeks.length - 1].end;
  const restOf = (cycle: Cycle) => cycle.weeks.find(({ type }) => type === "rest");
  const endOfWork = (cycle: Cycle) => restOf(cycle)?.start ?? endOf(cycle);

  const cycle = cycles[index];
  const first = cycles[index - (index % 2)];
  const second = cycles[index - (index % 2) + 1] ?? first;
  return {
    span: differenceInCalendarDays(endOf(cycle), startOf(cycle)),
    rest: differenceInCalendarDays(endOf(cycle), endOfWork(cycle)),
    offset: differenceInCalendarDays(startOf(cycle), startOf(first)),
    // The digit ends with the work of its second cycle, so the rest week after it is also the space between two digits
    digit: differenceInCalendarDays(endOfWork(second), startOf(first)),
  };
}

/** Sets custom properties. The numbers are days, and the styles turn them into lengths. */
const days = (values: Record<string, number>) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${name}`, value])) as CSSProperties;

/** Columns or rows as long as their days. */
const toTracks = (lengths: number[]) => lengths.map((length) => `minmax(0, ${length}fr)`).join(" ");

/**
 * The first level: the number of the year, drawn on the true scale of its days.
 * Every week of work carries a part of it, and the rest weeks run through it as empty space.
 */
export function YearPlan({
  year,
  today,
  blocks,
  workWeeks,
  restWeeks,
  introStep,
  onSkipIntro,
  onReplayIntro,
  onPlanYear,
  onOpenCycle,
  onOpenDays,
  returnFrom,
}: YearPlanProps) {
  const t = useTranslations("plan");
  const tCycle = useTranslations("cycle");
  const tHow = useTranslations("how");
  const locale = useLocale();
  const { getCycleName } = useCycleNaming();
  const cycles = groupByCycle(blocks);
  const listRef = useRef<HTMLOListElement>(null);
  const daysRef = useRef<HTMLButtonElement>(null);
  const returnRef = useRef(returnFrom);

  // Coming back leads to the same place: the same scroll position, with the focus on what was opened
  useLayoutEffect(() => {
    if (!returnRef.current) return;
    const { cycle, scrollTop } = returnRef.current;
    const button = cycle
      ? listRef.current?.children[cycle - 1]?.querySelector<HTMLElement>(".slice-open")
      : daysRef.current;
    window.scrollTo({ top: scrollTop, behavior: "instant" });
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, []);
  // Finished cycles step back only while the year is running. In a year that is over, nothing is left to stand out.
  const isRunning = blocks.some((block) => getWeekState(block, today) === "current");

  // Someone who comes back to a running plan first needs today and what comes next, not the invitation to begin.
  // Decided on arrival, so that nothing moves while the first goal is being written.
  const hasGoals = cycles.some(({ cycleNumber }) => getCycleName(cycleNumber));
  const [arrival, setArrival] = useState({ year, hasGoals });
  if (arrival.year !== year) setArrival({ year, hasGoals });
  const status = <YearStatus year={year} today={today} blocks={blocks} onPlanYear={onPlanYear} onOpenCycle={onOpenCycle} />;
  const isAhead = blocks[0].start > today;
  const leadsWithStatus = isRunning ? arrival.hasGoals : !isAhead;

  const nextRest = blocks.find((block) => block.type === "rest" && block.start > today);
  const restRange = nextRest && formatDateRange(nextRest.start, getLastDay(nextRest), locale);
  // Only one empty field speaks: the first that still has work ahead
  const nextToWrite = cycles.find((cycle) => !isCycleOver(cycle, today) && !getCycleName(cycle.cycleNumber));
  const months = Array.from({ length: 12 }, (_, month) => new Date(year, month, 1));

  return (
    <div className="plan">
      <div className="plan-head">
        {/* The drawing below shows it, and this says it */}
        <h1 className="sr-only" tabIndex={-1}>{t("title", { year })}</h1>
        <div className="plan-lead">
          {leadsWithStatus ? (
            status
          ) : (
            <p>{t(isAhead ? "ahead" : "running", { year, workWeeks, restWeeks, range: restRange ?? "" })}</p>
          )}
        </div>
      </div>
      <NamesNotice year={year} />

      <section
        id="calendar"
        tabIndex={-1}
        className="calendar plan-year"
        aria-label={t("cycles", { year })}
        data-intro={introStep ?? undefined}
        onPointerDown={introStep === null ? undefined : onSkipIntro}
      >
        {introStep !== null && <SkipIntro onSkip={onSkipIntro} />}
        <div
          className="months"
          aria-hidden="true"
          style={{ gridTemplateColumns: toTracks(months.map((month) => getDaysInMonth(month))) }}
        >
          {months.map((month) => (
            <span key={month.getMonth()}>{formatDate(month, "LLLL", locale)}</span>
          ))}
        </div>
        <ol
          ref={listRef}
          className="slices"
          style={{ "--tracks": toTracks(cycles.map((_, index) => getPlace(cycles, index).span)) } as CSSProperties}
        >
          {cycles.map((cycle, index) => {
            const { cycleNumber, weeks } = cycle;
            const { start } = weeks[0];
            const place = getPlace(cycles, index);
            const isCurrent = weeks.some((week) => getWeekState(week, today) === "current");
            const isOver = isCycleOver(cycle, today);
            const isPast = isRunning && isOver;
            const todayAt = differenceInCalendarDays(today, start);
            return (
              <ViewTransition key={`${year}-${cycleNumber}`} name={`cycle-${cycleNumber}`} share="cycle-zoom" default="none">
                <li
                  className="slice"
                  data-state={isCurrent ? "current" : isPast ? "past" : undefined}
                  data-named={getCycleName(cycleNumber) ? "" : undefined}
                  data-over={isOver || undefined}
                  data-next={cycle === nextToWrite || undefined}
                  style={days({ ...place, index })}
                >
                  <h2 className="sr-only">
                    {tCycle("name", { number: cycleNumber })}
                    {isPast && `. ${t("past")}`}
                  </h2>
                  {place.rest > 0 && (
                    <div className="slice-rest" aria-hidden="true">
                      {weeks.includes(nextRest!) && <span>{t("restWeek", { range: restRange! })}</span>}
                    </div>
                  )}
                  <div className="slice-land" aria-hidden="true">
                    <YearDigit digit={String(year)[Math.floor(index / 2)]} />
                    {weeks.slice(1).map((week) => (
                      <i key={week.weekInCycle} style={days({ at: differenceInCalendarDays(week.start, start) })} />
                    ))}
                  </div>
                  <div className="slice-text">
                    <GoalField
                      cycleNumber={cycleNumber}
                      isLast={index === cycles.length - 1}
                      isOver={isOver}
                      prompt={cycle === nextToWrite ? t("write") : ""}
                    />
                    <button type="button" className="slice-open" onClick={() => onOpenCycle(cycleNumber)}>
                      <span className="slice-dates">{formatDateRange(...getCycleRange(cycle), locale)}</span>
                      <span className="sr-only">. {t("open", { number: cycleNumber })}</span>
                    </button>
                  </div>
                  {isCurrent && (
                    <p className="today" data-side={todayAt < place.span / 2 ? "after" : "before"} style={days({ at: todayAt })}>
                      <span>{t("today")}</span>
                    </p>
                  )}
                </li>
              </ViewTransition>
            );
          })}
        </ol>
      </section>

      <footer className="plan-foot">
        {!leadsWithStatus && status}
        <div className="plan-links">
          <button ref={daysRef} type="button" className="text-button" onClick={onOpenDays}>
            {t("days")}
          </button>
          <button type="button" className="text-button" onClick={onReplayIntro}>
            {tHow("replay")}
          </button>
        </div>
      </footer>
    </div>
  );
}
