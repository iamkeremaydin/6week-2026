"use client";

import type { ReactNode, Ref } from "react";
import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { View } from "@/lib/calendar/place";
import { getCycleOn } from "@/lib/calendar/selection";
import { countDays, getCycleRange, getLastDay, getWeekState, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { formatDate, formatDateRange, formatMonthYear } from "@/lib/i18n/dateFormats";
import { NameField } from "./NameField";
import { RestLine } from "./RestLine";

/** Where an arrow leads. */
export interface Step {
  year: number;
  cycle?: number;
  /** 0-11 */
  month?: number;
}

interface PlaceHeadProps {
  headingRef: Ref<HTMLHeadingElement>;
  view: View;
  year: number;
  monthIndex: number;
  today: Date;
  cycles: Cycle[];
  cycle: Cycle;
  /** Missing at the first and the last month or cycle of the calendar. */
  previous?: Step;
  next?: Step;
  onStep: (step: Step) => void;
  /** Missing when today is in none of the years on offer. */
  onToday?: () => void;
  /** Controls of the view, before the ones that all views share. */
  children?: ReactNode;
}

/** Today and the next rest week. It never mentions a rest week of another year. */
function YearStatus({ year, today, cycles }: { year: number; today: Date; cycles: Cycle[] }) {
  const t = useTranslations("status");
  const locale = useLocale();
  const weeks = cycles.flatMap((cycle) => cycle.weeks);
  const nextRest = weeks.find(({ type, start }) => type === "rest" && start > today);
  const range = nextRest && formatDateRange(nextRest.start, getLastDay(nextRest), locale);
  const current = getCycleOn(cycles, today)?.weeks.find((week) => getWeekState(week, today) === "current");
  const daysUntilStart = differenceInCalendarDays(weeks[0].start, today);

  if (daysUntilStart > 0) return `${t("starts", { year, days: daysUntilStart })} ${t("firstRest", { range: range ?? "" })}`;
  if (!current) return t("over", { year });
  return `${t("today", {
    date: formatDate(today, locale === "tr" ? "d MMMM" : "MMMM d", locale),
    type: current.type,
    week: current.weekInCycle,
    cycle: current.cycleNumber,
  })} ${range ? t("nextRest", { range }) : t("noRestLeft", { year })}`;
}

/** The title of a view with one line of facts, and the arrows. Its height and its controls never move. */
export function PlaceHead({
  headingRef,
  view,
  year,
  monthIndex,
  today,
  cycles,
  cycle,
  previous,
  next,
  onStep,
  onToday,
  children,
}: PlaceHeadProps) {
  const t = useTranslations("steps");
  const tCycle = useTranslations("cycle");
  const tAgenda = useTranslations("agenda");
  const locale = useLocale();
  const { getCycleTitle, getSplit } = useCycleText();
  const { cycleNumber } = cycle;
  const month = new Date(year, monthIndex, 1);
  const weeks = cycles.flatMap((other) => other.weeks);

  const content: Record<View, () => [title: ReactNode, facts: ReactNode]> = {
    year: () => [year, <YearStatus key="status" year={year} today={today} cycles={cycles} />],
    cycle: () => [
      <NameField key={`${year}-${cycleNumber}`} cycleNumber={cycleNumber} isOver={isCycleOver(cycle, today)} />,
      <>
        <span>{tCycle("span", { number: cycleNumber, range: formatDateRange(...getCycleRange(cycle), locale) })}</span>
        <RestLine cycle={cycle} />
      </>,
    ],
    month: () => [formatMonthYear(month, locale), getSplit(countDays(weeks, month))],
    agenda: () => [
      tAgenda("heading", { year }),
      tAgenda("facts", {
        work: weeks.filter(({ type }) => type === "work").length,
        rest: weeks.filter(({ type }) => type === "rest").length,
      }),
    ],
  };
  const [title, facts] = content[view]();

  const getTarget = (step?: Step) => {
    if (!step) return "none";
    if (step.month !== undefined) return formatMonthYear(new Date(step.year, step.month, 1), locale);
    // The names of the other year are not at hand
    return step.year === year ? getCycleTitle(step.cycle!) : tCycle("ofYear", { number: step.cycle!, year: step.year });
  };
  const renderStep = (step: Step | undefined, direction: "left" | "right") => {
    const isPrevious = direction === "left";
    const label = t(view === "month" ? (isPrevious ? "previousMonth" : "nextMonth") : isPrevious ? "previousCycle" : "nextCycle", {
      target: getTarget(step),
    });
    return (
      <button type="button" className="round-button" aria-label={label} title={label} disabled={!step} onClick={() => step && onStep(step)}>
        <ChevronIcon direction={direction} />
      </button>
    );
  };

  return (
    <>
      <div className="head-title" aria-live="polite">
        <h1 ref={headingRef} id="calendar-title" tabIndex={-1} aria-label={view === "cycle" ? getCycleTitle(cycleNumber) : undefined}>
          {title}
        </h1>
        <p className="head-facts">{facts}</p>
      </div>
      {children}
      {view !== "year" && (
        <div className="head-tools">
          {onToday && (
            <button type="button" className="quiet-button today-button" onClick={onToday}>
              {t("today")}
            </button>
          )}
          <div className="head-steps">
            {renderStep(previous, "left")}
            {renderStep(next, "right")}
          </div>
        </div>
      )}
    </>
  );
}
