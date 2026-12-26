"use client";

import { ViewTransition } from "react";
import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block } from "@/lib/calendar/types";
import { getLastDay, getWeekState, isShown, type Cycle, type WeekFilter } from "@/lib/calendar/weeks";
import { isSupportedYear } from "@/lib/calendar/years";
import { formatDateRange } from "@/lib/i18n/dateFormats";
import { CycleHead } from "./CycleHead";
import { EmptyState } from "./EmptyState";

export interface PastWeeks {
  isShown: boolean;
  isStruck: boolean;
}

interface AgendaViewProps {
  year: number;
  today: Date;
  cycles: Cycle[];
  selected: number;
  filter: WeekFilter;
  past: PastWeeks;
  onPastChange: (past: PastWeeks) => void;
  onResetFilter: () => void;
  onSelect: (cycleNumber: number) => void;
  onOpenCycle: (cycleNumber: number) => void;
  onOpenWeek: (week: Block) => void;
  onPlanYear: (year: number) => void;
}

/** One week. Its row opens where it stands in its cycle, how far away it is, and the way to its month. */
function AgendaWeek({ week, today, isStruck, onOpen }: { week: Block; today: Date; isStruck: boolean; onOpen: () => void }) {
  const t = useTranslations("week");
  const locale = useLocale();
  const state = getWeekState(week, today);
  const lastDay = getLastDay(week);
  const isRest = week.type === "rest";
  const distance = {
    past: () => t("ended", { days: differenceInCalendarDays(today, lastDay) }),
    current: () => t("ends", { days: differenceInCalendarDays(lastDay, today) }),
    future: () => t("starts", { days: differenceInCalendarDays(week.start, today) }),
  }[state];

  return (
    <li
      className="agenda-week"
      data-type={week.type}
      data-state={state}
      data-struck={(isStruck && state === "past") || undefined}
      aria-current={state === "current" ? "date" : undefined}
    >
      <details>
        <summary>
          <span className="week-label">{isRest ? t("rest") : t("number", { week: week.weekInCycle })}</span>{" "}
          <span className="agenda-dates">{formatDateRange(week.start, lastDay, locale)}</span>{" "}
          {state === "current" && <b className="agenda-current">{t("current")}</b>}
          {state === "past" && <span className="sr-only">{t("past")}</span>}
          <ChevronIcon direction="down" />
        </summary>
        <div className="agenda-details">
          <p>
            {isRest ? t("restOfCycle", { cycle: week.cycleNumber }) : t("inCycle", { week: week.weekInCycle, cycle: week.cycleNumber })}{" "}
            {distance()}
          </p>
          <button type="button" className="quiet-button" onClick={onOpen}>
            {t("showInMonth")}
          </button>
        </div>
      </details>
    </li>
  );
}

/** The weeks of the year as a list, beside the cycle they belong to. Past weeks are hidden until asked for. */
export function AgendaView({
  year,
  today,
  cycles,
  selected,
  filter,
  past,
  onPastChange,
  onResetFilter,
  onSelect,
  onOpenCycle,
  onOpenWeek,
  onPlanYear,
}: AgendaViewProps) {
  const t = useTranslations("agenda");
  const tEmpty = useTranslations("empty");
  const { getCycleOption } = useCycleText();

  const isPast = (week: Block) => getWeekState(week, today) === "past";
  const hasPast = cycles.some(({ weeks }) => weeks.some(isPast));
  const groups = cycles
    .map((cycle) => ({ cycle, weeks: cycle.weeks.filter((week) => isShown(week, filter) && (past.isShown || !isPast(week))) }))
    .filter(({ weeks }) => weeks.length > 0);

  return (
    <div className="agenda">
      {hasPast && (
        <div className="agenda-options">
          <label className="check">
            <input
              type="checkbox"
              checked={past.isShown}
              onChange={(event) => onPastChange({ ...past, isShown: event.target.checked })}
            />
            {t("showPastWeeks")}
          </label>
          {past.isShown && (
            <label className="check">
              <input
                type="checkbox"
                checked={past.isStruck}
                onChange={(event) => onPastChange({ ...past, isStruck: event.target.checked })}
              />
              {t("strikePastWeeks")}
            </label>
          )}
        </div>
      )}

      {groups.length === 0 && (
        <EmptyState message={tEmpty("past")} onResetFilter={filter === "all" ? undefined : onResetFilter} />
      )}

      {groups.map(({ cycle, weeks }) => {
        const { cycleNumber } = cycle;
        const isSelected = cycleNumber === selected;
        return (
          <ViewTransition
            key={`${year}-${cycleNumber}`}
            name={isSelected ? `cycle-${cycleNumber}` : undefined}
            share="cycle-fold"
            default="none"
          >
            <section
              aria-label={getCycleOption(cycleNumber)}
              className="cycle-group"
              data-cycle={cycleNumber}
              data-selected={isSelected || undefined}
            >
              <CycleHead cycle={cycle} today={today} onOpen={() => onOpenCycle(cycleNumber)} onSelect={() => onSelect(cycleNumber)} />
              <ul className="cycle-group-weeks">
                {weeks.map((week) => (
                  <AgendaWeek
                    key={week.start.getTime()}
                    week={week}
                    today={today}
                    isStruck={past.isStruck}
                    onOpen={() => onOpenWeek(week)}
                  />
                ))}
              </ul>
            </section>
          </ViewTransition>
        );
      })}

      {isSupportedYear(year + 1) && (
        <button type="button" className="quiet-button agenda-next" onClick={() => onPlanYear(year + 1)}>
          {t("planYear", { year: year + 1 })}
        </button>
      )}
    </div>
  );
}
