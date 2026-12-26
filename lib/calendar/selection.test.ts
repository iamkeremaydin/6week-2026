import { describe, expect, it } from "vitest";
import { buildSixPlusOneBlocks } from "./cycle-logic";
import { getLandingMonth, resolveSelection } from "./selection";
import { groupByCycle } from "./weeks";

const getCycles = (year: number) =>
  groupByCycle(buildSixPlusOneBlocks({ cycleStartDate: new Date(year, 0, 1), workWeeks: 6, restWeeks: 1, weekStartsOn: 1 }, year));

const context = { year: 2027, cycles: getCycles(2027), today: new Date(2027, 5, 10) };
const resolve = (target: Parameters<typeof resolveSelection>[0], today = context.today) => {
  const { cycle, month } = resolveSelection(target, { ...context, today });
  return [cycle.cycleNumber, month];
};

describe("the month a cycle opens on", () => {
  it.each([
    [2, 1],
    // Begins on 30 August, with two days of that month
    [6, 8],
    [8, 11],
  ])("holds at least a week of cycle %i", (number, month) => {
    expect(getLandingMonth(context.cycles[number - 1], context.today)).toBe(month);
  });

  it("is that of today while the cycle runs", () => {
    expect(getLandingMonth(context.cycles[3], new Date(2027, 6, 2))).toBe(6);
  });
});

describe("the selected cycle", () => {
  it("is the one of today, or else the first", () => {
    expect(resolve({ view: "agenda" })[0]).toBe(4);
    expect(resolve({ view: "agenda" }, new Date(2026, 11, 26))[0]).toBe(1);
    expect(resolve({ view: "cycle", cycle: 12 })[0]).toBe(4);
  });

  it("stays while the month has some of its days", () => {
    expect(resolve({ view: "month", cycle: 5, month: 7 })).toEqual([5, 7]);
  });

  it("follows a month outside it, to the cycle with the most days there", () => {
    expect(resolve({ view: "month", cycle: 5, month: 9 })).toEqual([6, 9]);
    expect(resolve({ view: "month", month: 1 })).toEqual([1, 1]);
    expect(resolve({ view: "month", month: 3 })).toEqual([3, 3]);
  });
});
