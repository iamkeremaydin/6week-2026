"use client";

import type { CSSProperties } from "react";
import { addDays, addMonths, differenceInCalendarDays, max, min, startOfMonth } from "date-fns";
import { useLocale } from "next-intl";
import { getCycleMonday } from "@/lib/calendar/selection";
import { countDays, getCycleRange, type Cycle } from "@/lib/calendar/weeks";
import { formatDate, type Locale } from "@/lib/i18n/dateFormats";

/** Shorter leftovers of a month stay without a name. */
const DAYS_FOR_LEFTOVER = 8;

interface MonthPart {
  /** First day of the month. */
  month: Date;
  /** Days between the first Monday of the cycle and the month, or its first day in the cycle. */
  offset: number;
  days: number;
}

function getMonthParts(cycle: Cycle): MonthPart[] {
  const monday = getCycleMonday(cycle);
  const [first, last] = getCycleRange(cycle);
  const end = addDays(last, 1);
  const parts: MonthPart[] = [];
  for (let month = startOfMonth(first); month < end; month = addMonths(month, 1)) {
    const from = max([first, month]);
    const to = min([end, addMonths(month, 1)]);
    parts.push({ month, offset: differenceInCalendarDays(from, monday), days: differenceInCalendarDays(to, from) });
  }
  return parts;
}

/** For each cycle the months that have their longest part there, as 0-11. The other parts are leftovers. */
export function getMainMonths(cycles: Cycle[]): Map<number, Set<number>> {
  const count = (cycle: Cycle, month: Date) => {
    const { work, rest } = countDays(cycle.weeks, month);
    return work + rest;
  };
  const mainMonths = new Map(cycles.map(({ cycleNumber }) => [cycleNumber, new Set<number>()]));
  const year = cycles[0].weeks[0].start.getFullYear();
  for (let index = 0; index < 12; index++) {
    const month = new Date(year, index, 1);
    const longest = cycles.reduce((most, cycle) => (count(cycle, month) > count(most, month) ? cycle : most));
    mainMonths.get(longest.cycleNumber)!.add(index);
  }
  return mainMonths;
}

/**
 * One month name with the room it has, in days. Its second part and then the whole name drop out of sight
 * where the room is too small (see cycle-parts.css), so that it never runs into the next one or the rest week.
 */
function MonthName({ month, offset, room, kind, locale }: { month: Date; offset: number; room: number; kind?: string; locale: Locale }) {
  const name = formatDate(month, "LLLL", locale);
  const short = formatDate(month, "LLL", locale);
  return (
    <span className="month-name" data-kind={kind} style={{ "--offset": offset, "--room": room } as CSSProperties}>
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
  /** Months with their longest part in this cycle. Without them every name stands over the week in which its month begins. */
  mainMonths?: Set<number>;
}

/** The months over the days of a cycle. For the eye only; the dates are said in words elsewhere. */
export function MonthNames({ cycle, workDays, cycleDays, mainMonths }: MonthNamesProps) {
  const locale = useLocale();
  const toWeek = (offset: number) => Math.floor(offset / 7) * 7;

  const parts = getMonthParts(cycle)
    .map((part) => (mainMonths ? part : { ...part, offset: toWeek(part.offset) }))
    .filter((part, index, all) =>
      mainMonths ? mainMonths.has(part.month.getMonth()) || part.days >= DAYS_FOR_LEFTOVER : part.offset !== all[index + 1]?.offset
    );

  return (
    <div className="month-names" aria-hidden="true">
      {parts.map(({ month, offset }, index) => {
        const end = Math.min(parts[index + 1]?.offset ?? cycleDays, offset < workDays ? workDays : cycleDays);
        const isLeftover = mainMonths && !mainMonths.has(month.getMonth());
        return (
          <MonthName
            key={month.getMonth()}
            month={month}
            offset={offset}
            room={end - offset}
            // Beside the cycle before, the name can already be read there
            kind={isLeftover ? (index === 0 && cycle.cycleNumber % 2 === 0 ? "continued" : "leftover") : undefined}
            locale={locale}
          />
        );
      })}
    </div>
  );
}
