"use client";

import { useEffect, useRef, ViewTransition, type CSSProperties } from "react";
import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block } from "@/lib/calendar/types";
import { countDays, getCycleRange, getLastDay, getWeekState, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { formatDate, formatDateRange } from "@/lib/i18n/dateFormats";
import { GoalField } from "./GoalField";
import { LevelNav } from "./LevelNav";
import { NamesNotice } from "./NamesNotice";

interface CycleLevelProps {
  year: number;
  today: Date;
  cycle: Cycle;
  cycleCount: number;
  /** Weeks of a full cycle; the closing cycle of a year has fewer. */
  fullWeeks: number;
  onBack: () => void;
  onChangeCycle: (cycleNumber: number) => void;
  onOpenMonth: (monthIndex: number) => void;
  onOpenAgenda: () => void;
}

/** "15–21 Şub" into days and month, "29 Mar – 4 Nis" after its dash. */
function splitRange(range: string): string[] {
  const [from, to] = range.split("– ");
  return to ? [`${from}–`, to] : range.split("\u00a0");
}

/** The second level: one cycle as one shape, divided into its weeks. */
export function CycleLevel({
  year,
  today,
  cycle,
  cycleCount,
  fullWeeks,
  onBack,
  onChangeCycle,
  onOpenMonth,
  onOpenAgenda,
}: CycleLevelProps) {
  const t = useTranslations("cycleLevel");
  const tPlan = useTranslations("plan");
  const tCycle = useTranslations("cycle");
  const tWeek = useTranslations("week");
  const tMonth = useTranslations("month");
  const locale = useLocale();
  const { getLength } = useCycleText();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const { cycleNumber, weeks } = cycle;
  const isClosing = !weeks.some(({ type }) => type === "rest");
  const current = weeks.find((week) => getWeekState(week, today) === "current");

  // The heading takes the focus when the button that was pressed is gone, at the first and the last cycle
  const shownCycle = useRef(cycleNumber);
  useEffect(() => {
    if (shownCycle.current !== cycleNumber && document.activeElement === document.body) {
      headingRef.current?.focus({ preventScroll: true });
    }
    shownCycle.current = cycleNumber;
  }, [cycleNumber]);

  const getLabel = (week: Block) => {
    const days = differenceInCalendarDays(getLastDay(week), today);
    if (week.type === "rest") return week === current ? tWeek("restLeft", { days }) : tWeek("rest");
    return tWeek(week === current ? "numberLeft" : "number", { week: week.weekInCycle, days });
  };

  const renderStep = (offset: -1 | 1) => {
    const target = cycleNumber + offset;
    // Keeps the place of the other arrow
    if (target < 1 || target > cycleCount) return <span key={offset} />;
    return (
      <button
        key={offset}
        type="button"
        className="quiet-button"
        aria-label={`${t(offset === -1 ? "previous" : "next")} ${tCycle("name", { number: target })}`}
        onClick={() => onChangeCycle(target)}
      >
        <ChevronIcon direction={offset === -1 ? "left" : "right"} />
      </button>
    );
  };

  return (
    <div className="level cycle-level">
      <LevelNav parentTitle={tPlan("title", { year })} onBack={onBack} />

      <div className="cycle-head">
        {/* As in the month: arrows beside a name need no words of their own */}
        <div className="cycle-title">
          <h1 ref={headingRef} tabIndex={-1} aria-live="polite">
            {tCycle("name", { number: cycleNumber })}
          </h1>
          <div role="group" aria-label={t("steps")} className="level-steps">
            {renderStep(-1)}
            {renderStep(1)}
          </div>
        </div>
        <GoalField key={`${year}-${cycleNumber}`} cycleNumber={cycleNumber} isLast isOver={isCycleOver(cycle, today)} />
        <p className="cycle-facts">
          {t("facts", { range: formatDateRange(...getCycleRange(cycle), locale), length: getLength(countDays(weeks)) })}
        </p>
      </div>
      <NamesNotice year={year} />

      <section id="calendar" tabIndex={-1} className="calendar" aria-label={t("weeks", { number: cycleNumber })}>
        {/* Grows out of the part of the year that was opened */}
        <ViewTransition key={cycleNumber} name={`cycle-${cycleNumber}`} share="cycle-zoom" default="none">
          <ol className="week-plates" style={{ "--full-weeks": fullWeeks } as CSSProperties}>
            {weeks.map((week) => {
              const state = getWeekState(week, today);
              return (
                <li
                  key={week.weekInCycle}
                  className="week-plate"
                  data-type={week.type}
                  // As in the year: finished weeks step back only while the cycle is running
                  data-state={current ? state : undefined}
                  aria-current={state === "current" ? "date" : undefined}
                >
                  <button type="button" onClick={() => onOpenMonth(week.start.getMonth())}>
                    <span className="week-label">{getLabel(week)}</span>{" "}
                    <span className="week-dates" aria-hidden="true">
                      {/* Two parts, so that all weeks break at the same place where they stand side by side */}
                      {splitRange(formatDateRange(week.start, getLastDay(week), locale, { short: true })).map((part) => (
                        <span key={part}>{part} </span>
                      ))}
                    </span>
                    <ChevronIcon direction="right" />
                    <span className="sr-only">
                      {formatDateRange(week.start, getLastDay(week), locale)}. {tMonth("open", { month: formatDate(week.start, "LLLL", locale) })}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </ViewTransition>
        {isClosing && <p className="closing-note">{tPlan("closing")}</p>}
      </section>

      <footer className="plan-foot">
        <button type="button" className="text-button" onClick={onOpenAgenda}>
          {t("agenda")}
        </button>
      </footer>
    </div>
  );
}
