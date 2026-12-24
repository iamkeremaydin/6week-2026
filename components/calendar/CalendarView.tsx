"use client";

import {
  lazy,
  startTransition,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { MotionConfig } from "motion/react";
import { useTranslations } from "next-intl";
import { CycleMark } from "@/components/icons";
import { SystemControls } from "@/components/SystemControls";
import { useCycleLogic } from "@/hooks/useCycleLogic";
import { useIntro } from "@/hooks/useIntro";
import { useTheme } from "@/hooks/useTheme";
import { useToday } from "@/hooks/useToday";
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";
import type { ViewMode } from "@/lib/calendar/types";
import { getNow } from "@/lib/calendar/weeks";
import { isSupportedYear } from "@/lib/calendar/years";
import { CycleNamingProvider } from "@/lib/context/CycleNamingContext";
import { Filters } from "./Filters";
import { HowItWorks } from "./HowItWorks";
import { NamesNotice } from "./NamesNotice";
import { NowSentence } from "./NowSentence";
import { ViewSwitch } from "./ViewSwitch";
import { YearHeadline } from "./YearHeadline";
import { YearPlan } from "./YearPlan";
import { YearSwitch } from "./YearSwitch";

const MonthGrid = lazy(() => import("./MonthGrid").then((mod) => ({ default: mod.MonthGrid })));
const AgendaList = lazy(() => import("./AgendaList").then((mod) => ({ default: mod.AgendaList })));

export interface CalendarViewProps {
  year?: number;
  /** Shows the year controls and receives the year the user picks. */
  onYearChange?: (year: number) => void;
  /** Defaults to January 1 of the displayed year. */
  cycleStartDate?: Date;
  workWeeks?: number;
  restWeeks?: number;
  weekStartsOn?: 0 | 1;
}

/**
 * The whole page: the promise, where today is in the year, the controls and one of three views of the displayed year.
 */
export function CalendarView({
  year = new Date().getFullYear(),
  onYearChange,
  cycleStartDate,
  workWeeks = 6,
  restWeeks = 1,
  weekStartsOn = 1,
}: CalendarViewProps) {
  const [view, setView] = useState<ViewMode>("timeline");
  // Month index (0-11) picked by the user; null follows today
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [replays, setReplays] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const intro = useIntro();
  const today = useToday();
  const { theme } = useTheme();
  const t = useTranslations("app");

  const startTime = (cycleStartDate ?? new Date(year, 0, 1)).getTime();
  const { blocks, filteredBlocks, totalCycles, filterOptions, setFilterOptions } = useCycleLogic({
    year,
    cycleStartDate: useMemo(() => new Date(startTime), [startTime]),
    workWeeks,
    restWeeks,
    weekStartsOn,
  });

  const { now, nextYearRest } = useMemo(() => {
    const getBlocks = (ofYear: number) =>
      buildSixPlusOneBlocks(
        { cycleStartDate: cycleStartDate ?? new Date(ofYear, 0, 1), workWeeks, restWeeks, weekStartsOn },
        ofYear
      );
    return {
      now: today ? getNow(today, getBlocks) : undefined,
      nextYearRest: isSupportedYear(year + 1) ? getBlocks(year + 1).find((block) => block.type === "rest") : undefined,
    };
  }, [today, year, cycleStartDate, workWeeks, restWeeks, weekStartsOn]);

  // In a rest week the whole page takes the color of rest
  const weekType = now?.block.type;
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (weekType) dataset.week = weekType;
    return () => {
      delete dataset.week;
    };
  }, [weekType]);

  // Phones draw their own bar around the page, so it gets the color of the paper
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", getComputedStyle(document.documentElement).getPropertyValue("--paper").trim());
  }, [theme, weekType]);

  // Runs after the view has switched to the year
  useEffect(() => {
    if (replays > 0) {
      window.scrollTo({ top: 0, behavior: "instant" });
      mainRef.current?.querySelector("h1")?.focus({ preventScroll: true });
    }
  }, [replays]);

  if (!today) {
    return null;
  }

  // Until the cycle level exists, a cycle opens as its list of weeks
  const openCycle = (cycleNumber: number) =>
    startTransition(() => {
      setFilterOptions({ cycleNumber });
      setView("agenda");
    });

  const replayIntro = () => {
    setView("timeline");
    setReplays((count) => count + 1);
    intro.replay();
  };

  const resetFilter = () => setFilterOptions({ blockType: "all" });
  const viewProps = { year, today, blocks, filterOptions, onResetFilter: resetFilter, onYearChange, nextYearRest };

  return (
    <MotionConfig reducedMotion="user">
      <CycleNamingProvider year={year}>
        {weekType === "rest" && !intro.isNew && <div className="rest-spread" aria-hidden="true" />}
        <a href="#calendar" className="skip-link">
          {t("skipToCalendar")}
        </a>
        <div className="stage" data-view={view}>
          <header className="topbar">
            <p className="brand">
              <CycleMark />
              {t("name")}
            </p>
            <SystemControls />
          </header>
          <main ref={mainRef}>
            {view === "timeline" ? (
              <YearPlan
                year={year}
                today={today}
                blocks={blocks}
                workWeeks={workWeeks}
                restWeeks={restWeeks}
                introStep={intro.step}
                onSkipIntro={intro.skip}
                onReplayIntro={replayIntro}
                onYearChange={onYearChange}
                onOpenCycle={openCycle}
              />
            ) : (
              <>
                <YearHeadline cycleCount={totalCycles} workWeeks={workWeeks} restWeeks={restWeeks} />
                {now && <NowSentence now={now} />}
                <div className="toolbar">
                  {onYearChange && <YearSwitch year={year} onYearChange={onYearChange} />}
                  <ViewSwitch view={view} onViewChange={(next) => startTransition(() => setView(next))} />
                  <Filters
                    cycleNumbers={Array.from({ length: totalCycles }, (_, index) => index + 1)}
                    filterOptions={filterOptions}
                    onFilterChange={setFilterOptions}
                  />
                </div>
                <NamesNotice year={year} />
                <section id="calendar" tabIndex={-1} className="calendar">
                  <Suspense fallback={<div className="calendar-loading" />}>
                    <ViewTransition default="calendar-change">
                      {view === "month" ? (
                        <MonthGrid
                          {...viewProps}
                          monthIndex={selectedMonth ?? today.getMonth()}
                          onMonthChange={(monthIndex, ofYear) => {
                            setSelectedMonth(monthIndex);
                            if (ofYear !== year) onYearChange?.(ofYear);
                          }}
                        />
                      ) : (
                        <AgendaList {...viewProps} matches={filteredBlocks} />
                      )}
                    </ViewTransition>
                  </Suspense>
                </section>
              </>
            )}
          </main>
        </div>
        {view !== "timeline" && (
          <HowItWorks onReplay={replayIntro} />
        )}
      </CycleNamingProvider>
    </MotionConfig>
  );
}
