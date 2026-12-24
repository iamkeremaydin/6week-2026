"use client";

import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, ViewTransition } from "react";
import { MotionConfig } from "motion/react";
import { useTranslations } from "next-intl";
import { CycleMark } from "@/components/icons";
import { SystemControls } from "@/components/SystemControls";
import { useCycleLogic } from "@/hooks/useCycleLogic";
import { useIntro } from "@/hooks/useIntro";
import { useTheme } from "@/hooks/useTheme";
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";
import { getLevel, type Place } from "@/lib/calendar/place";
import { getNow, groupByCycle } from "@/lib/calendar/weeks";
import { isSupportedYear } from "@/lib/calendar/years";
import { CycleNamingProvider } from "@/lib/context/CycleNamingContext";
import { CycleLevel } from "./CycleLevel";
import { Filters } from "./Filters";
import { HowItWorks } from "./HowItWorks";
import { LevelNav } from "./LevelNav";
import { NamesNotice } from "./NamesNotice";
import { NowSentence } from "./NowSentence";
import { ViewSwitch } from "./ViewSwitch";
import { YearHeadline } from "./YearHeadline";
import { YearPlan } from "./YearPlan";
import { YearSwitch } from "./YearSwitch";

const MonthGrid = lazy(() => import("./MonthGrid").then((mod) => ({ default: mod.MonthGrid })));
const AgendaList = lazy(() => import("./AgendaList").then((mod) => ({ default: mod.AgendaList })));

export interface CalendarViewProps {
  today: Date;
  /** Shown until the visitor picks a year. */
  defaultYear: number;
  place: Place;
  /** One level deeper. */
  onOpen: (place: Place) => void;
  /** Another place on the same level. */
  onChange: (place: Place) => void;
  /** One level up. */
  onGoUp: (parent: Place) => void;
  workWeeks?: number;
  restWeeks?: number;
  weekStartsOn?: 0 | 1;
}

/**
 * The whole page, from far to near: the year, one of its cycles, or its days as months or a list.
 */
export function CalendarView({
  today,
  defaultYear,
  place,
  onOpen,
  onChange,
  onGoUp,
  workWeeks = 6,
  restWeeks = 1,
  weekStartsOn = 1,
}: CalendarViewProps) {
  const [replays, setReplays] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const intro = useIntro();
  const { theme } = useTheme();
  const t = useTranslations("app");
  const tPlan = useTranslations("plan");
  const tCycle = useTranslations("cycle");

  const year = place.year ?? defaultYear;
  const { blocks, filteredBlocks, totalCycles, filterOptions, setFilterOptions } = useCycleLogic({
    year,
    cycleStartDate: useMemo(() => new Date(year, 0, 1), [year]),
    workWeeks,
    restWeeks,
    weekStartsOn,
  });
  const cycles = groupByCycle(blocks);
  const cycle = cycles.find(({ cycleNumber }) => cycleNumber === place.cycle);
  const level = getLevel({ ...place, cycle: cycle?.cycleNumber });
  const isDays = level === "month" || level === "agenda";

  // Opened from a cycle, the days show that cycle; opened from the year, they show everything
  const [wasDays, setWasDays] = useState(false);
  if (isDays !== wasDays) {
    setWasDays(isDays);
    if (isDays) setFilterOptions({ blockType: "all", cycleNumber: cycle?.cycleNumber });
  }

  // Where to return to in the year. The cycle can change on the way, the scroll position belongs to the year.
  const [yearScroll, setYearScroll] = useState(0);
  const [lastCycle, setLastCycle] = useState<number>();
  if (cycle && cycle.cycleNumber !== lastCycle) setLastCycle(cycle.cycleNumber);

  const { now, nextYearRest } = useMemo(() => {
    const getBlocks = (ofYear: number) =>
      buildSixPlusOneBlocks({ cycleStartDate: new Date(ofYear, 0, 1), workWeeks, restWeeks, weekStartsOn }, ofYear);
    return {
      now: getNow(today, getBlocks),
      nextYearRest: isSupportedYear(year + 1) ? getBlocks(year + 1).find((block) => block.type === "rest") : undefined,
    };
  }, [today, year, workWeeks, restWeeks, weekStartsOn]);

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

  // Runs after the page has switched to the year
  useEffect(() => {
    if (replays > 0) {
      window.scrollTo({ top: 0, behavior: "instant" });
      mainRef.current?.querySelector("h1")?.focus({ preventScroll: true });
    }
  }, [replays]);

  // A new level starts at its top, with the focus on its title. The year instead returns to where it was.
  const previousLevel = useRef(level);
  useLayoutEffect(() => {
    if (previousLevel.current !== level && level !== "year") {
      window.scrollTo({ top: 0, behavior: "instant" });
      mainRef.current?.querySelector<HTMLElement>("h1, h2")?.focus({ preventScroll: true });
    }
    previousLevel.current = level;
  }, [level]);

  // The default year stays out of the address, so that the calendar keeps following the date
  const pickedYear = (picked: number) => (picked === defaultYear ? undefined : picked);
  const yearPlace: Place = { year: place.year };
  const parent: Place = cycle && isDays ? { ...yearPlace, cycle: cycle.cycleNumber } : yearPlace;
  const changeYear = (picked: number) => onChange({ year: pickedYear(picked), view: place.view, month: place.month });
  const openDays = (days: Pick<Place, "view" | "month">) =>
    onOpen({ ...yearPlace, cycle: level === "cycle" ? cycle?.cycleNumber : undefined, ...days });

  const replayIntro = () => {
    if (level !== "year") onGoUp(yearPlace);
    setReplays((count) => count + 1);
    intro.replay();
  };

  const viewProps = {
    year,
    today,
    blocks,
    filterOptions,
    onResetFilter: () => setFilterOptions({ blockType: "all" }),
    onYearChange: changeYear,
    nextYearRest,
  };

  return (
    <MotionConfig reducedMotion="user">
      <CycleNamingProvider year={year}>
        {weekType === "rest" && !intro.isNew && <div className="rest-spread" aria-hidden="true" />}
        <a href="#calendar" className="skip-link">
          {t("skipToCalendar")}
        </a>
        <div className="stage" data-view={level === "year" ? "timeline" : level}>
          <header className="topbar">
            <p className="brand">
              <CycleMark />
              {t("name")}
            </p>
            <SystemControls />
          </header>
          <main ref={mainRef}>
            {level === "year" && (
              <YearPlan
                year={year}
                today={today}
                blocks={blocks}
                workWeeks={workWeeks}
                restWeeks={restWeeks}
                introStep={intro.step}
                onSkipIntro={intro.skip}
                onReplayIntro={replayIntro}
                onYearChange={(picked) => onChange({ year: pickedYear(picked) })}
                onOpenCycle={(cycleNumber) => {
                  setYearScroll(window.scrollY);
                  onOpen({ ...yearPlace, cycle: cycleNumber });
                }}
                returnFrom={lastCycle === undefined ? undefined : { cycle: lastCycle, scrollTop: yearScroll }}
              />
            )}
            {level === "cycle" && cycle && (
              <CycleLevel
                year={year}
                today={today}
                cycle={cycle}
                cycleCount={totalCycles}
                fullWeeks={workWeeks + restWeeks}
                onBack={() => onGoUp(yearPlace)}
                onChangeCycle={(cycleNumber) => onChange({ ...yearPlace, cycle: cycleNumber })}
                onOpenMonth={(month) => openDays({ view: "month", month })}
                onOpenAgenda={() => openDays({ view: "agenda" })}
              />
            )}
            {isDays && (
              <div className="level">
                <LevelNav parentTitle={cycle ? tCycle("name", { number: cycle.cycleNumber }) : tPlan("title", { year })} onBack={() => onGoUp(parent)} />
                <YearHeadline cycleCount={totalCycles} workWeeks={workWeeks} restWeeks={restWeeks} />
                {now && <NowSentence now={now} />}
                <div className="toolbar">
                  <YearSwitch year={year} onYearChange={changeYear} />
                  <ViewSwitch
                    view={level}
                    onViewChange={(next) => (next === "timeline" ? onGoUp(yearPlace) : onChange({ ...place, view: next }))}
                  />
                  <Filters
                    cycleNumbers={cycles.map(({ cycleNumber }) => cycleNumber)}
                    filterOptions={filterOptions}
                    onFilterChange={setFilterOptions}
                  />
                </div>
                <NamesNotice year={year} />
                <section id="calendar" tabIndex={-1} className="calendar">
                  <Suspense fallback={<div className="calendar-loading" />}>
                    <ViewTransition default="calendar-change">
                      {level === "month" ? (
                        <MonthGrid
                          {...viewProps}
                          monthIndex={place.month ?? today.getMonth()}
                          onMonthChange={(month, ofYear) =>
                            onChange(
                              ofYear === year ? { ...place, month } : { year: pickedYear(ofYear), view: "month", month }
                            )
                          }
                        />
                      ) : (
                        <AgendaList {...viewProps} matches={filteredBlocks} />
                      )}
                    </ViewTransition>
                  </Suspense>
                </section>
              </div>
            )}
          </main>
        </div>
        {isDays && <HowItWorks onReplay={replayIntro} />}
      </CycleNamingProvider>
    </MotionConfig>
  );
}
