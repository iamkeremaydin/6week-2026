"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { useTranslations } from "next-intl";
import { CycleMark } from "@/components/icons";
import { SystemControls } from "@/components/SystemControls";
import { useCycleLogic } from "@/hooks/useCycleLogic";
import { useIntro } from "@/hooks/useIntro";
import { useTheme } from "@/hooks/useTheme";
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";
import { getLevel, type Place } from "@/lib/calendar/place";
import { getWeekState, groupByCycle } from "@/lib/calendar/weeks";
import { isSupportedYear } from "@/lib/calendar/years";
import { CycleNamingProvider } from "@/lib/context/CycleNamingContext";
import { CycleLevel } from "./CycleLevel";
import { DaysLevel } from "./DaysLevel";
import { HowItWorks } from "./HowItWorks";
import { YearPlan, type ReturnPoint } from "./YearPlan";
import { YearSwitch } from "./YearSwitch";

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
  const [arrivals, setArrivals] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const intro = useIntro();
  const { theme } = useTheme();
  const t = useTranslations("app");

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
  const isDays = level === "days";

  // Opened from a cycle, the days show that cycle; opened from the year, they show everything
  const [wasDays, setWasDays] = useState(false);
  if (isDays !== wasDays) {
    setWasDays(isDays);
    if (isDays) setFilterOptions({ blockType: "all", cycleNumber: cycle?.cycleNumber });
  }

  // Where to return to in the year. The cycle can change on the way.
  const [returnPoint, setReturnPoint] = useState<ReturnPoint>();
  if (cycle && cycle.cycleNumber !== returnPoint?.cycle) {
    setReturnPoint({ scrollTop: returnPoint?.scrollTop ?? 0, cycle: cycle.cycleNumber });
  }

  // In a rest week the whole page takes the color of rest
  const weekType = useMemo(() => {
    const ofYear = today.getFullYear();
    if (!isSupportedYear(ofYear)) return undefined;
    return buildSixPlusOneBlocks({ cycleStartDate: new Date(ofYear, 0, 1), workWeeks, restWeeks, weekStartsOn }, ofYear).find(
      (block) => getWeekState(block, today) === "current"
    )?.type;
  }, [today, workWeeks, restWeeks, weekStartsOn]);
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (weekType) dataset.week = weekType;
    return () => {
      delete dataset.week;
    };
  }, [weekType]);

  // Phones draw their own bar around the page, so it gets the color of the paper. The year has a paper of its own.
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", getComputedStyle(document.documentElement).getPropertyValue("--paper").trim());
  }, [theme, weekType, level]);

  const arrive = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    mainRef.current?.querySelector("h1")?.focus({ preventScroll: true });
  };

  // For buttons at the end of the page that lead back to its start
  useEffect(() => {
    if (arrivals > 0) arrive();
  }, [arrivals]);

  // A new level starts at its top, with the focus on its title. The year instead returns to where it was.
  const previousLevel = useRef(level);
  useLayoutEffect(() => {
    if (previousLevel.current !== level && (level !== "year" || !returnPoint)) arrive();
    previousLevel.current = level;
  }, [level, returnPoint]);

  // The default year stays out of the address, so that the calendar keeps following the date
  const pickedYear = (picked: number) => (picked === defaultYear ? undefined : picked);
  const yearPlace: Place = { year: place.year };
  const parent: Place = cycle && isDays ? { ...yearPlace, cycle: cycle.cycleNumber } : yearPlace;
  const goDeeper = (next: Place) => {
    if (level === "year") setReturnPoint({ scrollTop: window.scrollY, cycle: next.cycle });
    onOpen({ ...yearPlace, ...next });
  };
  // Years are independent, so the cycle of one is not carried over to the other
  const changeYear = (picked: number, month = place.month) => {
    if (filterOptions.cycleNumber) setFilterOptions({ ...filterOptions, cycleNumber: undefined });
    onChange({ year: pickedYear(picked), view: place.view, month });
  };
  const planYear = (picked: number) => {
    changeYear(picked);
    setArrivals((count) => count + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <CycleNamingProvider year={year}>
        {weekType === "rest" && !intro.isNew && <div className="rest-spread" aria-hidden="true" />}
        <a
          href="#calendar"
          className="skip-link"
          onClick={(event) => {
            // An address with a fragment would take the focus again on every way back
            event.preventDefault();
            document.getElementById("calendar")?.focus();
          }}
        >
          {t("skipToCalendar")}
        </a>
        <div className="stage" data-view={level}>
          {level === "year" && (
            <header className="topbar">
              <p className="brand">
                <CycleMark />
                {t("name")}
              </p>
              <YearSwitch year={year} onYearChange={changeYear} />
              <SystemControls />
            </header>
          )}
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
                onReplayIntro={() => {
                  setArrivals((count) => count + 1);
                  intro.replay();
                }}
                onPlanYear={planYear}
                onOpenCycle={(cycleNumber) => goDeeper({ cycle: cycleNumber })}
                onOpenDays={() => goDeeper({ view: "month" })}
                returnFrom={returnPoint}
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
                onOpenMonth={(month) => goDeeper({ cycle: cycle.cycleNumber, view: "month", month })}
                onOpenAgenda={() => goDeeper({ cycle: cycle.cycleNumber, view: "agenda" })}
              />
            )}
            {isDays && (
              <DaysLevel
                view={place.view ?? "month"}
                year={year}
                monthIndex={place.month ?? (year === today.getFullYear() ? today.getMonth() : 0)}
                today={today}
                blocks={blocks}
                matches={filteredBlocks}
                cycleNumbers={cycles.map(({ cycleNumber }) => cycleNumber)}
                filterOptions={filterOptions}
                onFilterChange={setFilterOptions}
                parentCycle={cycle?.cycleNumber}
                onBack={() => onGoUp(parent)}
                onViewChange={(view) => onChange({ ...place, view })}
                onYearChange={changeYear}
                onMonthChange={(month, ofYear) =>
                  ofYear === year ? onChange({ ...place, view: "month", month }) : changeYear(ofYear, month)
                }
                onPlanYear={planYear}
              />
            )}
          </main>
        </div>
        {/* The levels below the year begin with their own content; language and theme wait at the end */}
        {level !== "year" && (
          <footer className="page-foot">
            {isDays && <HowItWorks />}
            <SystemControls />
          </footer>
        )}
      </CycleNamingProvider>
    </MotionConfig>
  );
}
