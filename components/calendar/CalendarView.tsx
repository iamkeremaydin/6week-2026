"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { addMonths } from "date-fns";
import { useTranslations } from "next-intl";
import { CycleMark } from "@/components/icons";
import { SystemControls } from "@/components/SystemControls";
import { useCycles } from "@/hooks/useCycles";
import { useScrollbarWidth } from "@/hooks/useScrollbarWidth";
import { useTheme } from "@/hooks/useTheme";
import { getEdition } from "@/lib/address";
import { formatPlace, getView, type Place, type View } from "@/lib/calendar/place";
import { getCycleOn, resolveSelection } from "@/lib/calendar/selection";
import { getWeekState, isCycleOver, type WeekFilter as Filter } from "@/lib/calendar/weeks";
import { getNearestSupportedYear, isSupportedYear } from "@/lib/calendar/years";
import { CycleNamingProvider } from "@/lib/context/CycleNamingContext";
import { prefersReducedMotion } from "@/lib/motion";
import { AgendaView } from "./AgendaView";
import { CycleView } from "./CycleView";
import { MainNav } from "./MainNav";
import { MonthView } from "./MonthView";
import { NamesNotice } from "./NamesNotice";
import { PlaceHead, type Step } from "./PlaceHead";
import { UndoLine } from "./UndoLine";
import { WeekFilter, WeekFilterButton } from "./WeekFilter";
import { YearStrip } from "./YearStrip";
import { YearView } from "./YearView";

export interface CalendarViewProps {
  today: Date;
  /** Shown until the visitor picks a year. */
  defaultYear: number;
  place: Place;
  /** Where the visitor last asked to go. It is ahead of `place` while a transition runs. */
  getLatestPlace: () => Place;
  /** Another view. */
  onOpen: (place: Place) => void;
  /** Another place in the same view. */
  onChange: (place: Place) => void;
  workWeeks?: number;
  restWeeks?: number;
  weekStartsOn?: 0 | 1;
}

/** Where to go. What is left out stays as it is. */
interface Destination {
  view?: View;
  year?: number;
  cycle?: number;
  /** 0-11 */
  month?: number;
}

/** The whole page: one frame, and in it the year, a cycle, a month or the agenda. */
export function CalendarView({
  today,
  defaultYear,
  place,
  getLatestPlace,
  onOpen,
  onChange,
  workWeeks = 6,
  restWeeks = 1,
  weekStartsOn = 1,
}: CalendarViewProps) {
  const t = useTranslations("app");
  const { theme } = useTheme();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useScrollbarWidth(contentRef);

  const cyclesByYear = useCycles({ workWeeks, restWeeks, weekStartsOn });
  const locate = (at: Place) => {
    const year = at.year ?? defaultYear;
    const cycles = cyclesByYear.get(year)!;
    const view = getView(at);
    return { year, cycles, view, ...resolveSelection({ view, cycle: at.cycle, month: at.month }, { year, cycles, today }) };
  };
  const shown = locate(place);
  const { year, cycles, view, cycle, month } = shown;

  // The address of the year names no cycle, so the last one is remembered here
  const [remembered, setRemembered] = useState<{ year: number; cycle: number }>();
  if (view !== "year" && (remembered?.year !== year || remembered.cycle !== cycle.cycleNumber)) {
    setRemembered({ year, cycle: cycle.cycleNumber });
  }
  const getSelected = (at: typeof shown) =>
    at.view !== "year" ? at.cycle.cycleNumber : remembered?.year === at.year ? remembered.cycle : undefined;
  const selected = getSelected(shown);

  const [filter, setFilter] = useState<Filter>("all");
  const [isPastShown, setIsPastShown] = useState(false);
  // A selected cycle that is over would otherwise be missing in the agenda
  const [seen, setSeen] = useState<string>();
  const selection = view === "agenda" ? `${year}-${selected}` : undefined;
  if (selection !== seen) {
    setSeen(selection);
    if (selection && isCycleOver(cycle, today)) setIsPastShown(true);
  }

  // In a rest week the ground behind the frame takes the color of rest
  const weekType = useMemo(
    () =>
      cyclesByYear
        .get(today.getFullYear())
        ?.flatMap(({ weeks }) => weeks)
        .find((week) => getWeekState(week, today) === "current")?.type,
    [cyclesByYear, today]
  );
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (weekType) dataset.week = weekType;
    return () => {
      delete dataset.week;
    };
  }, [weekType]);

  // Phones draw their own bar above the page, so it gets the color of the frame
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", getComputedStyle(document.documentElement).getPropertyValue("--sheet").trim());
  }, [theme]);

  const showSelected = (behavior: ScrollBehavior) => {
    const content = contentRef.current!;
    const group = content.querySelector<HTMLElement>(`[data-cycle="${selected}"]`);
    const isOutOfSight = () => {
      if (!group || view === "cycle") return false;
      if (view === "agenda") return group !== content.querySelector("[data-cycle]");
      const { top } = content.getBoundingClientRect();
      const offset = group.getBoundingClientRect().top - top + content.scrollTop;
      // In a low window the page scrolls instead of the content
      const height = Math.min(content.clientHeight, window.innerHeight - top - window.scrollY);
      return offset + Math.min(group.offsetHeight, height * 0.4) > height;
    };

    if (isOutOfSight()) {
      group!.scrollIntoView({ block: view === "agenda" ? "start" : "nearest", behavior });
    } else {
      content.scrollTo?.({ top: 0, behavior });
      window.scrollTo({ top: 0, behavior });
    }
  };

  // A view opens at the selected cycle. Selecting by writing a name moves nothing.
  const address = formatPlace({ ...place, year });
  const previous = useRef<{ address: string; view: View; year: number }>(null);
  const isWriting = useRef(false);
  useLayoutEffect(() => {
    const from = previous.current;
    if (from?.address === address) return;
    previous.current = { address, view, year };
    if (isWriting.current) {
      isWriting.current = false;
      return;
    }
    const isSameList = view === "agenda" && from?.view === view && from.year === year;
    showSelected(isSameList && !prefersReducedMotion() ? "smooth" : "instant");

    // What was pressed can be gone, or an arrow at the end of its way.
    // The title got the focus when a cycle opened, and gives it back to that cycle in the year.
    const { activeElement } = document;
    const isLost = !activeElement || activeElement === document.body || activeElement.matches(":disabled");
    if (from && (isLost || (view === "year" && from.view !== "year" && activeElement === headingRef.current))) {
      const opened = view === "year" && contentRef.current!.querySelector<HTMLElement>(`[data-cycle="${selected}"] .cycle-dates`);
      (opened || headingRef.current)?.focus({ preventScroll: true });
    }
  });

  // The year of today stays out of the address, so that the calendar keeps following the date
  const isYearOfToday = (other: number) => other === defaultYear && other === getNearestSupportedYear(today.getFullYear());

  const seenMonth = useRef<{ year: number; cycle: number; month: number }>(null);
  // Counts from the latest place, so that quick clicks add up while the page is still on its way
  const go = (to: Destination) => {
    const latest = getLatestPlace();
    const from = locate(latest);
    const { view: nextView = from.view, year: nextYear = from.year, cycle: nextCycle = getSelected(from), month: nextMonth } = to;
    if (from.view === "month") seenMonth.current = { year: from.year, cycle: from.cycle.cycleNumber, month: from.month };
    const next: Place = { year: isYearOfToday(nextYear) ? undefined : nextYear };
    if (nextView !== "year") {
      const last = seenMonth.current;
      const target = resolveSelection(
        {
          view: nextView,
          cycle: nextCycle,
          month: nextMonth ?? (last?.year === nextYear && last.cycle === nextCycle ? last.month : undefined),
        },
        { year: nextYear, cycles: cyclesByYear.get(nextYear)!, today }
      );
      // Without a selection the address stays open, and the view follows the date
      if (nextCycle !== undefined || nextView === "cycle") next.cycle = target.cycle.cycleNumber;
      if (nextView !== "cycle") next.view = nextView;
      if (nextView === "month" && next.cycle !== undefined) next.month = target.month;
    }

    if (nextView !== from.view) onOpen(next);
    else if (formatPlace({ ...next, year: nextYear }) !== formatPlace({ ...latest, year: from.year })) onChange(next);
    else showSelected(prefersReducedMotion() ? "instant" : "smooth");
  };

  const select = (cycleNumber: number) => {
    const latest = getLatestPlace();
    const from = locate(latest);
    if (cycleNumber === getSelected(from)) return;
    if (from.view === "year") {
      setRemembered({ year: from.year, cycle: cycleNumber });
    } else {
      isWriting.current = true;
      onChange({ ...latest, cycle: cycleNumber, month: from.view === "month" ? from.month : undefined });
    }
  };

  const getStep = (offset: -1 | 1, { year, cycles, view, cycle, month } = shown): Step | undefined => {
    if (view === "month") {
      const target = addMonths(new Date(year, month, 1), offset);
      return isSupportedYear(target.getFullYear()) ? { year: target.getFullYear(), month: target.getMonth() } : undefined;
    }
    const target = cycle.cycleNumber + offset;
    if (target >= 1 && target <= cycles.length) return { year, cycle: target };
    const others = cyclesByYear.get(year + offset);
    return others && { year: year + offset, cycle: offset === 1 ? 1 : others.length };
  };

  const focusTitle = () => headingRef.current?.focus({ preventScroll: true });
  const cycleOfToday = getCycleOn(cyclesByYear.get(today.getFullYear()) ?? [], today);
  const openCycle = (cycleNumber: number) => go({ view: "cycle", cycle: cycleNumber });
  const hasFilter = view === "month" || view === "agenda";

  // A new screen fades in, except the one that the page opens with
  const screen = view === "month" ? `month-${year}-${month}` : view === "cycle" ? `cycle-${year}-${selected}` : `${view}-${year}`;
  const [firstScreen] = useState(screen);

  return (
    <CycleNamingProvider year={year}>
      <a
        href="#calendar"
        className="skip-link"
        onClick={(event) => {
          // An address with a fragment would take the focus again on every way back
          event.preventDefault();
          contentRef.current?.focus();
        }}
      >
        {t("skipToCalendar")}
      </a>
      <div className="frame" data-view={view}>
        <header className="bar">
          <p className="brand">
            <CycleMark />
            <span>{t(getEdition() === "2027" ? "name2027" : "name")}</span>
          </p>
          <SystemControls />
        </header>
        <MainNav view={view} year={year} onViewChange={(next) => go({ view: next })} onYearChange={(next) => go({ year: next, month: view === "month" ? locate(getLatestPlace()).month : undefined })} />
        <main className="place">
          <div className="head">
            <PlaceHead
              headingRef={headingRef}
              view={view}
              year={year}
              monthIndex={month}
              today={today}
              cycles={cycles}
              cycle={cycle}
              previous={getStep(-1)}
              next={getStep(1)}
              onStep={(offset) => {
                const step = getStep(offset, locate(getLatestPlace()));
                if (step) go(step);
              }}
              onToday={cycleOfToday && (() => go({ year: today.getFullYear(), cycle: cycleOfToday.cycleNumber, month: today.getMonth() }))}
            >
              {hasFilter && <WeekFilterButton filter={filter} onFilterChange={setFilter} />}
            </PlaceHead>
            {hasFilter && <WeekFilter filter={filter} onFilterChange={setFilter} />}
            {view !== "year" && (
              <YearStrip
                year={year}
                today={today}
                cycles={cycles}
                selected={cycle.cycleNumber}
                monthIndex={view === "month" ? month : undefined}
                onSelect={(cycleNumber) => go({ cycle: cycleNumber })}
              />
            )}
          </div>
          <div ref={contentRef} id="calendar" className="content" role="region" aria-labelledby="calendar-title" tabIndex={0}>
            <NamesNotice year={year} />
            <div
              key={screen}
              className="view"
              data-first={screen === firstScreen || undefined}
            >
              {view === "year" && (
                <YearView
                  year={year}
                  today={today}
                  cycles={cycles}
                  selected={selected}
                  workWeeks={workWeeks}
                  restWeeks={restWeeks}
                  onSelect={select}
                  onOpenCycle={openCycle}
                  onReset={focusTitle}
                />
              )}
              {view === "cycle" && (
                <CycleView
                  today={today}
                  cycle={cycle}
                  workWeeks={workWeeks}
                  restWeeks={restWeeks}
                  onOpenWeek={(week) => go({ view: "month", month: week.start.getMonth() })}
                />
              )}
              {view === "month" && (
                <MonthView
                  year={year}
                  monthIndex={month}
                  today={today}
                  cycles={cycles}
                  selected={cycle.cycleNumber}
                  filter={filter}
                  onResetFilter={() => setFilter("all")}
                  onSelect={select}
                  onOpenCycle={openCycle}
                  onOpenMonth={(next) => go({ month: next })}
                />
              )}
              {view === "agenda" && (
                <AgendaView
                  year={year}
                  today={today}
                  cycles={cycles}
                  selected={cycle.cycleNumber}
                  filter={filter}
                  isPastShown={isPastShown}
                  onPastChange={setIsPastShown}
                  onResetFilter={() => setFilter("all")}
                  onSelect={select}
                  onOpenCycle={openCycle}
                  onOpenWeek={(week) => go({ view: "month", cycle: week.cycleNumber, month: week.start.getMonth() })}
                  onPlanYear={(next) => go({ view: "year", year: next })}
                />
              )}
            </div>
          </div>
        </main>
        <UndoLine year={year} onUndone={focusTitle} />
      </div>
    </CycleNamingProvider>
  );
}
