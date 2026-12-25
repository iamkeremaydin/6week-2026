"use client";

import { lazy, Suspense, useRef, useState, ViewTransition } from "react";
import { addMonths } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { DaysView } from "@/lib/calendar/place";
import type { Block, FilterOptions } from "@/lib/calendar/types";
import { getWeekState } from "@/lib/calendar/weeks";
import { isSupportedYear } from "@/lib/calendar/years";
import { formatDate, formatMonthYear } from "@/lib/i18n/dateFormats";
import { Filters } from "./Filters";
import { LevelNav } from "./LevelNav";
import { NamesNotice } from "./NamesNotice";
import { ViewSwitch } from "./ViewSwitch";
import { YearSwitch } from "./YearSwitch";

const MonthGrid = lazy(() => import("./MonthGrid").then((module) => ({ default: module.MonthGrid })));
const AgendaList = lazy(() => import("./AgendaList").then((module) => ({ default: module.AgendaList })));

interface DaysLevelProps {
  view: DaysView;
  year: number;
  /** 0-11 */
  monthIndex: number;
  today: Date;
  blocks: Block[];
  /** The weeks that match the filter. */
  matches: Block[];
  cycleNumbers: number[];
  filterOptions: FilterOptions;
  onFilterChange: (options: FilterOptions) => void;
  /** The cycle the days were opened from, if any. */
  parentCycle?: number;
  onBack: () => void;
  onViewChange: (view: DaysView) => void;
  onYearChange: (year: number) => void;
  onMonthChange: (monthIndex: number, year: number) => void;
  /** Leads on to the next year from the end of the list. */
  onPlanYear: (year: number) => void;
}

/** The third level: single days, as months or as a list. The filters belong only here. */
export function DaysLevel({
  view,
  year,
  monthIndex,
  today,
  blocks,
  matches,
  cycleNumbers,
  filterOptions,
  onFilterChange,
  parentCycle,
  onBack,
  onViewChange,
  onYearChange,
  onMonthChange,
  onPlanYear,
}: DaysLevelProps) {
  const t = useTranslations("month");
  const tAgenda = useTranslations("agenda");
  const tPlan = useTranslations("plan");
  const { getCycleTitle } = useCycleText();
  const locale = useLocale();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // null until the user picks: hidden by default, but shown when everything on the list has passed,
  // because it would otherwise be empty
  const [showPastChoice, setShowPastChoice] = useState<boolean | null>(null);
  const [isStruck, setIsStruck] = useState(true);
  const showPast = showPastChoice ?? matches.every((block) => getWeekState(block, today) === "past");

  const month = new Date(year, monthIndex, 1);
  const isToday = today.getFullYear() === year && (view === "agenda" || today.getMonth() === monthIndex);
  const gridProps = { year, today, blocks, filterOptions, onResetFilter: () => onFilterChange({ blockType: "all" }) };

  const goToToday = () => {
    if (view === "month") onMonthChange(today.getMonth(), today.getFullYear());
    else onYearChange(today.getFullYear());
    // This button disappears when used
    headingRef.current?.focus({ preventScroll: true });
  };

  const renderMonthButton = (offset: -1 | 1) => {
    const target = addMonths(month, offset);
    return (
      <button
        type="button"
        className="quiet-button"
        disabled={!isSupportedYear(target.getFullYear())}
        aria-label={t(offset === -1 ? "previous" : "next", { month: formatMonthYear(target, locale) })}
        onClick={() => {
          onMonthChange(target.getMonth(), target.getFullYear());
          // At either end of the two years this button disappears
          if (!isSupportedYear(addMonths(target, offset).getFullYear())) headingRef.current?.focus({ preventScroll: true });
        }}
      >
        {offset === -1 && <ChevronIcon direction="left" />}
        {offset === 1 && <ChevronIcon direction="right" />}
      </button>
    );
  };

  return (
    <div className="level days-level">
      <LevelNav parentTitle={parentCycle ? getCycleTitle(parentCycle) : tPlan("title", { year })} onBack={onBack}>
        <ViewSwitch view={view} onViewChange={onViewChange} />
      </LevelNav>

      <div className="days-head">
        <h1 ref={headingRef} tabIndex={-1} aria-live="polite">
          {view === "month" ? formatMonthYear(month, locale) : tAgenda("heading", { year })}
        </h1>
        {view === "month" && (
          <div className="days-steps">
            {renderMonthButton(-1)}
            {renderMonthButton(1)}
          </div>
        )}
        <div className="days-tools">
          <YearSwitch year={year} onYearChange={onYearChange} />
          {!isToday && isSupportedYear(today.getFullYear()) && (
            <button type="button" className="quiet-button" onClick={goToToday}>
              {t("goToToday")}
            </button>
          )}
          <Filters cycleNumbers={cycleNumbers} filterOptions={filterOptions} onFilterChange={onFilterChange}>
            {view === "agenda" && (
              <div>
                <label className="check">
                  <input type="checkbox" checked={showPast} onChange={(event) => setShowPastChoice(event.target.checked)} />
                  {tAgenda("showPastWeeks")}
                </label>
                {showPast && (
                  <label className="check">
                    <input type="checkbox" checked={isStruck} onChange={(event) => setIsStruck(event.target.checked)} />
                    {tAgenda("strikePastWeeks")}
                  </label>
                )}
              </div>
            )}
          </Filters>
        </div>
      </div>
      <NamesNotice year={year} />

      <section id="calendar" tabIndex={-1} className="calendar">
        <Suspense fallback={<div className="calendar-loading" />}>
          <ViewTransition default="calendar-change">
            {view === "month" ? (
              <MonthGrid {...gridProps} monthIndex={monthIndex} onMonthChange={(target) => onMonthChange(target, year)} />
            ) : (
              <AgendaList
                {...gridProps}
                matches={matches}
                showPast={showPast}
                isStruck={isStruck}
                onShowPast={() => setShowPastChoice(true)}
                onOpenMonth={(target) => {
                  onMonthChange(target, year);
                  window.scrollTo({ top: 0, behavior: "instant" });
                  headingRef.current?.focus({ preventScroll: true });
                }}
                onPlanYear={onPlanYear}
              />
            )}
          </ViewTransition>
        </Suspense>
      </section>
    </div>
  );
}
