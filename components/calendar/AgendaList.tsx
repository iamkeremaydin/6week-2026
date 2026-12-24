"use client";

import { useId, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block } from "@/lib/calendar/types";
import { getLastDay, getWeekState, groupByCycle } from "@/lib/calendar/weeks";
import { formatDateRange, formatFullDateWithWeekday } from "@/lib/i18n/dateFormats";
import { EmptyState } from "./EmptyState";

interface AgendaListProps {
  year: number;
  today: Date;
  blocks: Block[];
  /** The weeks that match the filter. */
  matches: Block[];
  onResetFilter: () => void;
  onYearChange?: (year: number) => void;
  nextYearRest?: Block;
}

/** One week. The row is a button that opens the details below it. */
function AgendaWeek({ block, today, isStruck }: { block: Block; today: Date; isStruck: boolean }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const detailsId = useId();
  const t = useTranslations("week");
  const locale = useLocale();
  const { getPosition } = useCycleText();
  const state = getWeekState(block, today);
  const lastDay = getLastDay(block);

  return (
    <li
      className="agenda-week"
      data-type={block.type}
      data-state={state}
      data-struck={isStruck || undefined}
      data-week-number={block.type === "rest" ? 7 : block.weekInCycle}
      aria-current={state === "current" ? "date" : undefined}
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={isExpanded ? detailsId : undefined}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <i className={`shape shape-${block.type}`} />
        <span className="agenda-dates">{formatDateRange(block.start, lastDay, locale)}</span>{" "}
        <span className="agenda-label">
          {block.type === "rest" ? t("rest") : t("number", { week: block.weekInCycle })}
        </span>{" "}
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
            </dl>
          </m.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/** The weeks of the year as a list, grouped by cycle. Past weeks are hidden until asked for. */
export function AgendaList({
  year,
  today,
  blocks,
  matches,
  onResetFilter,
  onYearChange,
  nextYearRest,
}: AgendaListProps) {
  const t = useTranslations("agenda");
  const tEmpty = useTranslations("empty");
  const locale = useLocale();
  const { getCycleTitle } = useCycleText();
  // null until the user picks: hidden by default, but shown when the whole year has passed,
  // because the list would otherwise be empty
  const [showPastChoice, setShowPastChoice] = useState<boolean | null>(null);
  const [isStruck, setIsStruck] = useState(true);

  const isPast = (block: Block) => getWeekState(block, today) === "past";
  const showPast = showPastChoice ?? blocks.every(isPast);
  const visible = showPast ? matches : matches.filter((block) => !isPast(block));

  return (
    <div className="agenda-view">
      <div className="agenda-head">
        <h2 tabIndex={-1}>{t("heading", { year })}</h2>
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
        <section key={cycleNumber} className="agenda-cycle">
          <h3>{getCycleTitle(cycleNumber)}</h3>
          <ul>
            {weeks.map((block) => (
              <AgendaWeek key={block.start.getTime()} block={block} today={today} isStruck={isStruck && isPast(block)} />
            ))}
          </ul>
        </section>
      ))}

      {nextYearRest && (
        <div className="agenda-end">
          <p>
            {t("endOfYear", { year })}{" "}
            {t("nextRest", {
              year: year + 1,
              range: formatDateRange(nextYearRest.start, getLastDay(nextYearRest), locale),
            })}
          </p>
          {onYearChange && (
            <button type="button" className="button" onClick={() => onYearChange(year + 1)}>
              {t("openYear", { year: year + 1 })}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
