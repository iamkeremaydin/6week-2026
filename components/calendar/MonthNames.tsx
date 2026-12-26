"use client";

import type { CSSProperties } from "react";
import { addDays, addMonths, differenceInCalendarDays, max, startOfMonth } from "date-fns";
import { useLocale } from "next-intl";
import { getCycleMonday } from "@/lib/calendar/selection";
import { getCycleRange, type Cycle } from "@/lib/calendar/weeks";
import { formatMonth, formatShortMonth, type Locale } from "@/lib/i18n/dateFormats";

interface MonthPart {
  /** First day of the month. */
  month: Date;
  /** Days between the first Monday of the cycle and the week in which the month begins, or the first week. */
  offset: number;
}

function getMonthParts(cycle: Cycle): MonthPart[] {
  const monday = getCycleMonday(cycle);
  const [first, last] = getCycleRange(cycle);
  const end = addDays(last, 1);
  const parts: MonthPart[] = [];
  for (let month = startOfMonth(first); month < end; month = addMonths(month, 1)) {
    const from = max([first, month]);
    parts.push({ month, offset: Math.floor(differenceInCalendarDays(from, monday) / 7) * 7 });
  }
  return parts;
}

/**
 * One month name with the room it has, in days. Its second part and then the whole name drop out of sight
 * where the room is too small (see cycle-parts.css), so that it never runs into the next one or the rest week.
 */
function MonthName({ month, offset, room, locale }: { month: Date; offset: number; room: number; locale: Locale }) {
  const name = formatMonth(month, locale);
  const short = formatShortMonth(month, locale);
  return (
    <span className="month-name" style={{ "--offset": offset, "--room": room } as CSSProperties}>
      <span>{short}</span>
      {name.startsWith(short) && <span>{name.slice(short.length)}</span>}
    </span>
  );
}

interface MonthNamesProps {
  cycle: Cycle;
  /** Days of work and of a whole cycle, also where New Year cuts it off. */
  workDays: number;
  cycleDays: number;
}

/** The months over the weeks in which they begin. For the eye only; the dates are said in words elsewhere. */
export function MonthNames({ cycle, workDays, cycleDays }: MonthNamesProps) {
  const locale = useLocale();
  const parts = getMonthParts(cycle).filter((part, index, all) => part.offset !== all[index + 1]?.offset);

  return (
    <div className="month-names" aria-hidden="true">
      {parts.map(({ month, offset }, index) => {
        const end = Math.min(parts[index + 1]?.offset ?? cycleDays, offset < workDays ? workDays : cycleDays);
        return <MonthName key={month.getMonth()} month={month} offset={offset} room={end - offset} locale={locale} />;
      })}
    </div>
  );
}
