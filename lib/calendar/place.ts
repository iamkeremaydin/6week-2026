/**
 * Where the visitor is in the calendar: the year, one cycle of it, or its days as months or a list.
 * The address holds it, so that the back button, a reload and a link all lead to the same place.
 */

import { isSupportedYear } from "./years";

export type DaysView = "month" | "agenda";

export interface Place {
  /** Missing while the visitor has not picked a year. The calendar then follows today. */
  year?: number;
  /** The selected cycle. Without a view, it is the one that is open. */
  cycle?: number;
  view?: DaysView;
  /** 0-11, for the month view. Missing for the month that the cycle opens on. */
  month?: number;
}

export type View = "year" | "cycle" | DaysView;

export function getView({ view, cycle }: Place): View {
  return view ?? (cycle ? "cycle" : "year");
}

export type Level = "year" | "cycle" | "days";

export function getLevel({ view, cycle }: Place): Level {
  if (view) return "days";
  return cycle ? "cycle" : "year";
}

/** Reads an address. Anything it does not know is left out. */
export function parsePlace(search: string): Place {
  const params = new URLSearchParams(search);
  const read = (key: string, isValid: (value: number) => boolean) => {
    const value = Number(params.get(key) || NaN);
    return Number.isInteger(value) && isValid(value) ? value : undefined;
  };
  const view = params.get("view");
  const month = read("month", (value) => value >= 1 && value <= 12);

  return {
    year: read("year", isSupportedYear),
    cycle: read("cycle", (value) => value >= 1 && value <= 53),
    view: view === "month" || view === "agenda" ? view : undefined,
    month: view === "month" && month !== undefined ? month - 1 : undefined,
  };
}

export function formatPlace({ year, cycle, view, month }: Place): string {
  const params = new URLSearchParams();
  if (year !== undefined) params.set("year", String(year));
  if (cycle !== undefined) params.set("cycle", String(cycle));
  if (view) params.set("view", view);
  if (view === "month" && month !== undefined) params.set("month", String(month + 1));
  const search = params.toString();
  return search && `?${search}`;
}
