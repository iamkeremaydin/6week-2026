"use client";

import { useLayoutEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import type { IntroStep } from "@/hooks/useIntro";
import type { Block } from "@/lib/calendar/types";
import { useCycleText } from "@/hooks/useCycleText";
import { countDays, getCycleRange, getWeekState, groupByCycle, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";
import { formatDateRange } from "@/lib/i18n/dateFormats";
import { GoalField } from "./GoalField";
import { NamesNotice } from "./NamesNotice";
import { SkipIntro } from "./SkipIntro";
import { YearStatus } from "./YearStatus";
import { YearSwitch } from "./YearSwitch";

interface YearPlanProps {
  year: number;
  today: Date;
  blocks: Block[];
  workWeeks: number;
  restWeeks: number;
  introStep: IntroStep | null;
  onSkipIntro: () => void;
  onReplayIntro: () => void;
  onYearChange?: (year: number) => void;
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

/**
 * The rhythm of a cycle as one bar: a long part of work and a short part of rest.
 * The closing cycle of a year has no rest week, so its bar is as short as its days.
 */
function Rhythm({ cycle, today, workWeeks }: { cycle: Cycle; today: Date; workWeeks: number }) {
  const t = useTranslations("plan");
  const work = cycle.weeks.filter(({ type }) => type === "work");
  const lastWork = work[work.length - 1];
  const hasRest = work.length < cycle.weeks.length;
  // Counted back from full weeks, because the first week of a year can be cut off at its start
  const fullDays = workWeeks * 7;
  const days = hasRest ? fullDays : (lastWork.weekInCycle - 1) * 7 + differenceInCalendarDays(lastWork.end, lastWork.start);

  const current = cycle.weeks.find((week) => getWeekState(week, today) === "current");
  const daysDone = current && (current.weekInCycle - 1) * 7 + ((today.getDay() + 6) % 7) + 1;

  return (
    <span
      className="rhythm"
      aria-hidden="true"
      data-resting={current?.type === "rest" || undefined}
      style={{ "--length": days / fullDays, "--done": Math.min((daysDone ?? 0) / days, 1) } as CSSProperties}
    >
      <i className="rhythm-work" />
      {hasRest ? <i className="rhythm-rest" /> : <small>{t("closing")}</small>}
    </span>
  );
}

/** The first level: the whole year as one shape, divided into its cycles. */
export function YearPlan({
  year,
  today,
  blocks,
  workWeeks,
  restWeeks,
  introStep,
  onSkipIntro,
  onReplayIntro,
  onYearChange,
  onPlanYear,
  onOpenCycle,
  onOpenDays,
  returnFrom,
}: YearPlanProps) {
  const t = useTranslations("plan");
  const tCycle = useTranslations("cycle");
  const tHow = useTranslations("how");
  const locale = useLocale();
  const { getLength } = useCycleText();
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
      ? listRef.current?.children[cycle - 1]?.querySelector<HTMLElement>(".plate-open")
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
  const leadsWithStatus = isRunning && arrival.hasGoals;
  const status = <YearStatus year={year} today={today} blocks={blocks} onPlanYear={onPlanYear} onOpenCycle={onOpenCycle} />;

  return (
    <div className="plan" style={{ "--work": workWeeks, "--rest-weeks": restWeeks } as CSSProperties}>
      <div className="plan-head">
        <h1 tabIndex={-1}>{t("title", { year })}</h1>
        <div className="plan-lead">
          {leadsWithStatus ? status : <p>{t("invitation", { count: cycles.length })}</p>}
          {/* Says once what the two colors of the bars mean */}
          <p className="plan-key">
            {t.rich("rhythm", {
              work: (text) => <span data-type="work">{text}</span>,
              rest: (text) => <span data-type="rest">{text}</span>,
              workWeeks,
              restWeeks,
            })}
          </p>
        </div>
        {onYearChange && <YearSwitch year={year} onYearChange={onYearChange} />}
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
        <ol ref={listRef} className="plates">
          {cycles.map((cycle, index) => {
            const { cycleNumber, weeks } = cycle;
            const isCurrent = weeks.some((week) => getWeekState(week, today) === "current");
            const isOver = isCycleOver(cycle, today);
            const isDone = isRunning && isOver;
            const isClosing = !weeks.some(({ type }) => type === "rest");
            return (
              <ViewTransition key={`${year}-${cycleNumber}`} name={`cycle-${cycleNumber}`} share="cycle-zoom" default="none">
                <li className="plate" data-state={isCurrent ? "current" : isDone ? "past" : undefined}>
                  <h2>
                    <span aria-hidden="true">{cycleNumber}</span>
                    <span className="sr-only">{tCycle("name", { number: cycleNumber })}{isDone && `. ${t("done")}`}</span>
                    {isCurrent && <small>{t("now")}</small>}
                  </h2>
                  <GoalField cycleNumber={cycleNumber} isLast={index === cycles.length - 1} isOver={isOver} />
                  <button type="button" className="plate-open" onClick={() => onOpenCycle(cycleNumber)}>
                    <span className="plate-dates">
                      {formatDateRange(...getCycleRange(cycle), locale)}
                    </span>{" "}
                    <span className="plate-length">{getLength(countDays(weeks))}</span>
                    <ChevronIcon direction="right" />
                    <span className="sr-only">
                      {isClosing && `. ${t("closing")}`}. {t("open", { number: cycleNumber })}
                    </span>
                    <Rhythm cycle={cycle} today={today} workWeeks={workWeeks} />
                  </button>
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
