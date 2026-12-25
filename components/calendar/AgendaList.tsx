"use client";

import { useId, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block } from "@/lib/calendar/types";
import { countDays, getCycleRange, getLastDay, getWeekState, groupByCycle, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { isSupportedYear } from "@/lib/calendar/years";
import { formatDate, formatDateRange, formatFullDateWithWeekday } from "@/lib/i18n/dateFormats";
import { EmptyState } from "./EmptyState";
import { GoalField } from "./GoalField";

interface AgendaListProps {
  year: number;
  today: Date;
  blocks: Block[];
  /** The weeks that match the filter. */
  matches: Block[];
  onResetFilter: () => void;
  onOpenMonth: (monthIndex: number) => void;
  onPlanYear: (year: number) => void;
}

interface AgendaWeekProps {
  block: Block;
  today: Date;
  isStruck: boolean;
  onOpenMonth: (monthIndex: number) => void;
}

/** One week. The row is a button that opens the details below it. */
function AgendaWeek({ block, today, isStruck, onOpenMonth }: AgendaWeekProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const detailsId = useId();
  const t = useTranslations("week");
  const tMonth = useTranslations("month");
  const locale = useLocale();
  const { getPosition } = useCycleText();
  const state = getWeekState(block, today);
  const lastDay = getLastDay(block);
  const month = state === "current" ? today : block.start;
  const status = {
    past: () => t("ended", { days: differenceInCalendarDays(today, lastDay) }),
    current: () => t("daysLeft", { days: differenceInCalendarDays(lastDay, today) }),
    future: () => t("starts", { days: differenceInCalendarDays(block.start, today) }),
  }[state];

  return (
    <li
      className="agenda-week"
      data-type={block.type}
      data-state={state}
      data-struck={isStruck || undefined}
      aria-current={state === "current" ? "date" : undefined}
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={isExpanded ? detailsId : undefined}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="agenda-label">
          {block.type === "rest" ? t("rest") : t("number", { week: block.weekInCycle })}
        </span>{" "}
        <span className="agenda-dates">{formatDateRange(block.start, lastDay, locale)}</span>{" "}
        {state !== "future" && <span className="agenda-state">{t(state)}</span>}
        <ChevronIcon direction={isExpanded ? "up" : "down"} />
      </button>
      <AnimatePresence initial={false}>
        {isExpanded && (
          <m.div
            id={detailsId}
            className="agenda-details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <dl>
              <div>
                <dt>{t("start")}</dt>
                <dd>{formatFullDateWithWeekday(block.start, locale)}</dd>
              </div>
              <div>
                <dt>{t("end")}</dt>
                <dd>{formatFullDateWithWeekday(lastDay, locale)}</dd>
              </div>
              <div>
                <dt>{t("position")}</dt>
                <dd>{getPosition(block)}</dd>
              </div>
              <div>
                <dt>{t("status")}</dt>
                <dd>{status()}</dd>
              </div>
            </dl>
            <button type="button" className="text-button" onClick={() => onOpenMonth(month.getMonth())}>
              {tMonth("open", { month: formatDate(month, "LLLL", locale) })}
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/** The goal of a cycle with its dates and length. They describe the whole cycle, also when some of its weeks are hidden. */
function AgendaGoal({ cycle, today }: { cycle: Cycle; today: Date }) {
  const tCycle = useTranslations("cycle");
  const locale = useLocale();
  const { getLength, getSplit } = useCycleText();
  const { cycleNumber, weeks } = cycle;
  const days = countDays(weeks);

  return (
    <div className="agenda-goal">
      <h2>{tCycle("name", { number: cycleNumber })}</h2>
      <GoalField cycleNumber={cycleNumber} isLast isOver={isCycleOver(cycle, today)} />
      <p>{formatDateRange(...getCycleRange(cycle), locale)}</p>
      <p>
        <strong>{getLength(days)}</strong>: {getSplit(days)}
      </p>
    </div>
  );
}

/** The weeks of the year as a list, grouped by goal. Past weeks are hidden until asked for. */
export function AgendaList({
  year,
  today,
  blocks,
  matches,
  onResetFilter,
  onOpenMonth,
  onPlanYear,
}: AgendaListProps) {
  const t = useTranslations("agenda");
  const tEmpty = useTranslations("empty");
  const tStatus = useTranslations("status");
  const locale = useLocale();
  const { getCycleOption } = useCycleText();
  const cycles = groupByCycle(blocks);
  // null until the user picks: hidden by default, but shown when everything on the list has passed,
  // because it would otherwise be empty
  const [showPastChoice, setShowPastChoice] = useState<boolean | null>(null);
  const [isStruck, setIsStruck] = useState(true);

  const isPast = (block: Block) => getWeekState(block, today) === "past";
  const showPast = showPastChoice ?? matches.every(isPast);
  const visible = showPast ? matches : matches.filter((block) => !isPast(block));

  return (
    <div>
      <div className="agenda-options">
        <label className="check">
          <input type="checkbox" checked={showPast} onChange={(event) => setShowPastChoice(event.target.checked)} />
          {t("showPastWeeks")}
        </label>
        {showPast && (
          <label className="check">
            <input type="checkbox" checked={isStruck} onChange={(event) => setIsStruck(event.target.checked)} />
            {t("strikePastWeeks")}
          </label>
        )}
      </div>

      {visible.length === 0 && (
        <EmptyState
          message={matches.length > 0 ? tEmpty("past") : tEmpty("year", { year })}
          onResetFilter={onResetFilter}
        >
          {matches.length > 0 && (
            <button type="button" className="button button-solid" onClick={() => setShowPastChoice(true)}>
              {t("showPastWeeks")}
            </button>
          )}
        </EmptyState>
      )}

      {groupByCycle(visible).map(({ cycleNumber, weeks }) => (
        <section key={`${year}-${cycleNumber}`} className="agenda-cycle" aria-label={getCycleOption(cycleNumber)}>
          <AgendaGoal cycle={cycles.find((cycle) => cycle.cycleNumber === cycleNumber)!} today={today} />
          <ul>
            {weeks.map((block) => (
              <AgendaWeek
                key={block.start.getTime()}
                block={block}
                today={today}
                isStruck={isStruck && isPast(block)}
                onOpenMonth={onOpenMonth}
              />
            ))}
          </ul>
        </section>
      ))}

      {isSupportedYear(year + 1) && (
        <p className="agenda-end">
          {t("endOfYear", { year })}{" "}
          <button type="button" className="text-button" onClick={() => onPlanYear(year + 1)}>
            {tStatus("planYear", { year: year + 1 })}
          </button>
        </p>
      )}
    </div>
  );
}
