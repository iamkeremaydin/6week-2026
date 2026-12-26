"use client";

import { ViewTransition, type CSSProperties } from "react";
import { differenceInCalendarDays, endOfMonth } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { useCycleText } from "@/hooks/useCycleText";
import { countDays, getCycleRange, type Cycle } from "@/lib/calendar/weeks";
import { formatDate, formatDateRange } from "@/lib/i18n/dateFormats";

interface YearStripProps {
  year: number;
  today: Date;
  cycles: Cycle[];
  selected: number;
  /** 0-11, marked in the month view. */
  monthIndex?: number;
  onSelect: (cycleNumber: number) => void;
}

/** The whole year in small, at the scale of its days. It shows the place of the selected cycle and leads to the others. */
export function YearStrip({ year, today, cycles, selected, monthIndex, onSelect }: YearStripProps) {
  const t = useTranslations("year");
  const locale = useLocale();
  const { getCycleTitle, getCycleOption } = useCycleText();
  const share = (days: number) => ({ "--days": days }) as CSSProperties;

  return (
    <div className="strip">
      <div className="strip-months" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => {
          const month = new Date(year, index, 1);
          return (
            <span key={index} data-current={index === monthIndex || undefined} style={share(endOfMonth(month).getDate())}>
              {formatDate(month, "LLL", locale)}
            </span>
          );
        })}
      </div>
      <div role="group" aria-label={t("cycles", { year })} className="strip-cycles">
        {cycles.map((cycle) => {
          const { cycleNumber } = cycle;
          const [first, last] = getCycleRange(cycle);
          const { work, rest } = countDays(cycle.weeks);
          const isSelected = cycleNumber === selected;
          const range = formatDateRange(first, last, locale);
          return (
            // The selected cycle is on the page in full, and that part carries its name
            <ViewTransition key={cycleNumber} name={isSelected ? undefined : `cycle-${cycleNumber}`} share="cycle-fold" default="none">
              <button
                type="button"
                className="strip-cycle"
                style={share(work + rest)}
                aria-current={isSelected || undefined}
                aria-label={`${getCycleOption(cycleNumber)}, ${range}`}
                title={`${getCycleTitle(cycleNumber)}, ${range}`}
                onClick={() => onSelect(cycleNumber)}
              >
                <span className="strip-track">
                  <i className="strip-work" style={{ flexGrow: work }} />
                  {rest > 0 && <i className="strip-rest" style={{ flexGrow: rest }} />}
                  {first <= today && today <= last && (
                    <i
                      className="strip-today"
                      style={{ insetInlineStart: `${((differenceInCalendarDays(today, first) + 0.5) / (work + rest)) * 100}%` }}
                    />
                  )}
                </span>
                <span className="strip-number">{cycleNumber}</span>
                <span className="strip-name">{getCycleTitle(cycleNumber)}</span>
              </button>
            </ViewTransition>
          );
        })}
      </div>
    </div>
  );
}
