"use client";

import { ViewTransition, type CSSProperties } from "react";
import { addMonths, differenceInCalendarDays, startOfMonth } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { getCycleRange, getWeekState, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { formatShortMonth } from "@/lib/i18n/dateFormats";
import { CycleDates } from "./CycleHead";
import { NameField } from "./NameField";
import { YearFoot } from "./YearFoot";

interface YearViewProps {
  year: number;
  today: Date;
  cycles: Cycle[];
  selected?: number;
  workWeeks: number;
  restWeeks: number;
  onSelect: (cycleNumber: number) => void;
  onOpenCycle: (cycleNumber: number) => void;
  onReset: () => void;
}

/** The weeks of a cycle as the logo draws them: a square for each week of work, a circle for rest, or why there is none. */
function Rhythm({ cycle, today }: { cycle: Cycle; today: Date }) {
  const t = useTranslations("year");
  const tCycle = useTranslations("cycle");
  const { weeks } = cycle;
  const rest = weeks.filter(({ type }) => type === "rest").length;
  const current = weeks.find((week) => getWeekState(week, today) === "current");
  const closing = rest === 0 && tCycle("closing");
  const label = t("rhythm", { work: weeks.length - rest, rest, current: current?.type ?? "none", week: current?.weekInCycle ?? 0 });

  return (
    <span role="img" className="rhythm" aria-label={closing ? `${label} ${closing}` : label}>
      {weeks.map((week) => (
        <i key={week.weekInCycle} data-type={week.type} data-current={week === current || undefined} />
      ))}
      {closing && <span style={{ gridColumn: `${weeks.length + 1} / -1` }}>{closing}</span>}
    </span>
  );
}

/** The months that begin in a cycle, where they begin. Row by row they add up to one scale from January to December. */
function MonthScale({ cycle }: { cycle: Cycle }) {
  const locale = useLocale();
  const [first, last] = getCycleRange(cycle);
  const months = Array.from({ length: 3 }, (_, index) => addMonths(startOfMonth(first), index)).filter((month) => first <= month && month <= last);
  const getPlace = (month: Date) => differenceInCalendarDays(month, first) / (differenceInCalendarDays(last, first) + 1);

  return (
    <span className="year-scale" aria-hidden="true">
      {months.map((month) => (
        <span key={month.getMonth()} style={{ insetBlockStart: `${getPlace(month) * 100}%` }}>
          {formatShortMonth(month, locale)}
        </span>
      ))}
    </span>
  );
}

/** The whole year in one look: the list of the agenda with one row per cycle, its weeks folded into marks. */
export function YearView({ year, today, cycles, selected, workWeeks, restWeeks, onSelect, onOpenCycle, onReset }: YearViewProps) {
  const t = useTranslations("year");
  const tCycle = useTranslations("cycle");

  return (
    <div className="year" style={{ "--work-weeks": workWeeks, "--rest-weeks": restWeeks } as CSSProperties}>
      <p className="year-key">
        {t.rich("method", { work: workWeeks, rest: restWeeks, part: (text) => <span>{text}</span> })}
      </p>
      <ol className="year-rows" aria-label={t("cycles", { year })}>
        {cycles.map((cycle) => {
          const { cycleNumber } = cycle;
          return (
            <ViewTransition key={`${year}-${cycleNumber}`} name={`cycle-${cycleNumber}`} share="cycle-fold" default="none">
              <li className="year-row" data-cycle={cycleNumber} data-selected={cycleNumber === selected || undefined}>
                <h2 className="sr-only">{tCycle("name", { number: cycleNumber })}</h2>
                <NameField cycleNumber={cycleNumber} isOver={isCycleOver(cycle, today)} onSelect={() => onSelect(cycleNumber)} />
                <CycleDates cycle={cycle} onOpen={() => onOpenCycle(cycleNumber)} />
                <Rhythm cycle={cycle} today={today} />
                <MonthScale cycle={cycle} />
              </li>
            </ViewTransition>
          );
        })}
      </ol>
      <YearFoot year={year} onReset={onReset} />
    </div>
  );
}
