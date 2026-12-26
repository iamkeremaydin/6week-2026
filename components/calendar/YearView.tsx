"use client";

import { ViewTransition, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { getWeekState, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { CycleDates } from "./CycleHead";
import { NameField } from "./NameField";

interface YearViewProps {
  year: number;
  today: Date;
  cycles: Cycle[];
  selected?: number;
  workWeeks: number;
  restWeeks: number;
  onSelect: (cycleNumber: number) => void;
  onOpenCycle: (cycleNumber: number) => void;
}

/** The weeks of a cycle as the logo draws them: a square for each week of work, a circle for rest. */
function Rhythm({ cycle, today }: { cycle: Cycle; today: Date }) {
  const t = useTranslations("year");
  const { weeks } = cycle;
  const rest = weeks.filter(({ type }) => type === "rest").length;
  const current = weeks.find((week) => getWeekState(week, today) === "current");

  return (
    <span
      role="img"
      className="rhythm"
      aria-label={t("rhythm", { work: weeks.length - rest, rest, current: current?.type ?? "none", week: current?.weekInCycle ?? 0 })}
    >
      {weeks.map((week) => (
        <i key={week.weekInCycle} data-type={week.type} data-current={week === current || undefined} />
      ))}
    </span>
  );
}

/** The whole year in one look: the list of the agenda with one row per cycle, its weeks folded into marks. */
export function YearView({ year, today, cycles, selected, workWeeks, restWeeks, onSelect, onOpenCycle }: YearViewProps) {
  const t = useTranslations("year");
  const tCycle = useTranslations("cycle");

  return (
    <div className="year" style={{ "--work-weeks": workWeeks, "--rest-weeks": restWeeks } as CSSProperties}>
      <p className="year-key">
        <span>{t("work", { count: workWeeks })}</span> <span>{t("rest", { count: restWeeks })}</span>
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
              </li>
            </ViewTransition>
          );
        })}
      </ol>
    </div>
  );
}
