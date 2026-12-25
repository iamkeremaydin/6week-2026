import { getDaysInMonth } from "date-fns";
import { describe, expect, it } from "vitest";
import { buildSixPlusOneBlocks } from "./cycle-logic";
import { countDays, getMonthsOfCycle, getSharesOfMonth, groupByCycle } from "./weeks";

const buildYear = (year: number) =>
  buildSixPlusOneBlocks({ cycleStartDate: new Date(year, 0, 1), workWeeks: 6, restWeeks: 1, weekStartsOn: 1 }, year);

const sum = (shares: { work: number; rest: number }[]) => shares.reduce((days, { work, rest }) => days + work + rest, 0);

describe("the share of each goal", () => {
  it("splits February 2027 between the first two cycles", () => {
    expect(getSharesOfMonth(buildYear(2027), new Date(2027, 1, 1))).toEqual([
      { cycleNumber: 1, work: 7, rest: 7 },
      { cycleNumber: 2, work: 14, rest: 0 },
    ]);
  });

  it.each([2026, 2027])("adds up to the full length of every month of %i", (year) => {
    const blocks = buildYear(year);
    for (let index = 0; index < 12; index++) {
      const month = new Date(year, index, 1);
      expect(sum(getSharesOfMonth(blocks, month))).toBe(getDaysInMonth(month));
    }
  });

  it.each([2026, 2027])("adds up to the length of every cycle of %i, and of the year", (year) => {
    const cycles = groupByCycle(buildYear(year));
    cycles.forEach((cycle) => expect(sum(getMonthsOfCycle(cycle))).toBe(sum([countDays(cycle.weeks)])));
    expect(sum(cycles.map(({ weeks }) => countDays(weeks)))).toBe(365);
  });

  it("splits a cycle between the months it covers", () => {
    const [, second] = groupByCycle(buildYear(2027));
    expect(getMonthsOfCycle(second)).toEqual([
      { month: new Date(2027, 1, 1), work: 14, rest: 0 },
      { month: new Date(2027, 2, 1), work: 28, rest: 3 },
      { month: new Date(2027, 3, 1), work: 0, rest: 4 },
    ]);
  });
});
