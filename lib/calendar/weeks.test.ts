import { getDaysInMonth } from "date-fns";
import { describe, expect, it } from "vitest";
import { buildSixPlusOneBlocks } from "./cycle-logic";
import { countDays, groupByCycle } from "./weeks";

const buildYear = (year: number) =>
  buildSixPlusOneBlocks({ cycleStartDate: new Date(year, 0, 1), workWeeks: 6, restWeeks: 1, weekStartsOn: 1 }, year);

const sum = (shares: { work: number; rest: number }[]) => shares.reduce((days, { work, rest }) => days + work + rest, 0);

const getShares = (year: number, month: number) =>
  groupByCycle(buildYear(year)).map(({ weeks }) => countDays(weeks, new Date(year, month, 1)));

describe("the days of a cycle in a month", () => {
  it("splits February 2027 between the first two cycles", () => {
    expect(getShares(2027, 1).slice(0, 3)).toEqual([
      { work: 7, rest: 7 },
      { work: 14, rest: 0 },
      { work: 0, rest: 0 },
    ]);
  });

  it.each([2026, 2027])("adds up to the full length of every month of %i", (year) => {
    for (let month = 0; month < 12; month++) {
      expect(sum(getShares(year, month))).toBe(getDaysInMonth(new Date(year, month, 1)));
    }
  });

  it.each([2026, 2027])("adds up to the full length of %i", (year) => {
    const cycles = groupByCycle(buildYear(year));
    expect(sum(cycles.map(({ weeks }) => countDays(weeks)))).toBe(365);
  });
});
