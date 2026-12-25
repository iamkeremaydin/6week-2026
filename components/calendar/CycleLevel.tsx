"use client";

import { useEffect, useRef, ViewTransition, type CSSProperties } from "react";
import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block } from "@/lib/calendar/types";
import { countDays, getCycleRange, getLastDay, getMonthsOfCycle, getWeekState, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { formatDate, formatDateRange } from "@/lib/i18n/dateFormats";
import { GoalField } from "./GoalField";
import { LevelNav } from "./LevelNav";
import { NamesNotice } from "./NamesNotice";
import { Shares } from "./Shares";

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
  const { getLength, getLengthWithRest, getSplit } = useCycleText();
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

  const getNote = (week: Block) =>
    week === current ? tWeek("daysLeft", { days: differenceInCalendarDays(getLastDay(week), today) }) : null;

  const renderStep = (offset: -1 | 1) => {
    const target = cycleNumber + offset;
    if (target < 1 || target > cycleCount) return null;
    return (
      <button key={offset} type="button" className="quiet-button" aria-label={`${t(offset === -1 ? "previous" : "next")} ${tCycle("name", { number: target })}`} onClick={() => onChangeCycle(target)}>
        {offset === -1 && <ChevronIcon direction="left" />}
        {/* Phones have room for the number only */}
        <span className="step-short">{target}</span>
        <span className="step-long">{tCycle("name", { number: target })}</span>
        {offset === 1 && <ChevronIcon direction="right" />}
      </button>
    );
  };

  return (
    <div className="level cycle-level">
      <LevelNav parentTitle={tPlan("title", { year })} onBack={onBack}>
        <div role="group" aria-label={t("steps")} className="level-steps">
          {renderStep(-1)}
          {renderStep(1)}
        </div>
      </LevelNav>

      <div className="cycle-head">
        <h1 ref={headingRef} tabIndex={-1} aria-live="polite">
          <span aria-hidden="true">{cycleNumber}</span>
          <span className="sr-only">{tCycle("name", { number: cycleNumber })}</span>
        </h1>
        <GoalField key={`${year}-${cycleNumber}`} cycleNumber={cycleNumber} isLast isOver={isCycleOver(cycle, today)} />
        <p className="cycle-facts">
          <span>{formatDateRange(...getCycleRange(cycle), locale, { withYear: true })}</span>{" "}
          <span>
            <strong>{getLength(countDays(weeks))}</strong>: {getSplit(countDays(weeks))}
          </span>
        </p>
      </div>
      <NamesNotice year={year} />
      <Shares
        of="cycle"
        label={t("months", { number: cycleNumber })}
        shares={getMonthsOfCycle(cycle).map(({ month, ...days }) => ({
          ...days,
          key: month.getMonth(),
          title: formatDate(month, "LLLL", locale),
          text: getLengthWithRest(days),
        }))}
      />

      <section id="calendar" tabIndex={-1} className="calendar" aria-label={t("weeks", { number: cycleNumber })}>
        {/* Grows out of the part of the year that was opened */}
        <ViewTransition key={cycleNumber} name={`cycle-${cycleNumber}`} share="cycle-zoom" default="none">
          <ol className="week-plates" style={{ "--full-weeks": fullWeeks } as CSSProperties}>
            {weeks.map((week) => {
              const state = getWeekState(week, today);
              const note = getNote(week);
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
                    <span className="week-label">
                      {week.type === "rest" ? tWeek("rest") : tWeek("number", { week: week.weekInCycle })}
                    </span>{" "}
                    {note && <span className="week-note">{note}</span>}{" "}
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
        <button type="button" className="text-button" onClick={() => onOpenMonth((current ? today : weeks[0].start).getMonth())}>
          {t("month")}
        </button>
        <button type="button" className="text-button" onClick={onOpenAgenda}>
          {t("agenda")}
        </button>
      </footer>
    </div>
  );
}
