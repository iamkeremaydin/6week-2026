import { afterEach, describe, expect, it, vi } from "vitest";
import { format } from "date-fns";
import { buildSixPlusOneBlocks, getBlockForDate, getTotalCycles } from "./cycle-logic";
import type { Block } from "./types";

const buildYear = (year: number) =>
  buildSixPlusOneBlocks(
    { cycleStartDate: new Date(year, 0, 1), workWeeks: 6, restWeeks: 1, weekStartsOn: 1 },
    year
  );

const day = (date: Date) => format(date, "yyyy-MM-dd");

/** [cycle, week in cycle, type, start, exclusive end] */
const describeBlock = (block: Block) => [
  block.cycleNumber,
  block.weekInCycle,
  block.type,
  day(block.start),
  day(block.end),
];

/** Every year must be covered without gaps or overlaps, from 1 January to 31 December. */
function expectFullCoverage(blocks: Block[], year: number) {
  expect(blocks[0].start).toEqual(new Date(year, 0, 1));
  expect(blocks[blocks.length - 1].end).toEqual(new Date(year + 1, 0, 1));
  for (let i = 1; i < blocks.length; i++) {
    expect(blocks[i].start).toEqual(blocks[i - 1].end);
    expect(blocks[i].start.getDay()).toBe(1);
  }
}

describe("2026", () => {
  const blocks = buildYear(2026);

  it("keeps its 8 cycles and 53 blocks", () => {
    expect(getTotalCycles(blocks)).toBe(8);
    expect(blocks).toHaveLength(53);
    expectFullCoverage(blocks, 2026);
  });

  it("keeps its cycle and rest week dates", () => {
    const firstWeeks = blocks.filter((b) => b.weekInCycle === 1).map((b) => day(b.start));
    expect(firstWeeks).toEqual([
      "2026-01-01", "2026-02-16", "2026-04-06", "2026-05-25",
      "2026-07-13", "2026-08-31", "2026-10-19", "2026-12-07",
    ]);
    const restWeeks = blocks.filter((b) => b.type === "rest").map((b) => day(b.start));
    expect(restWeeks).toEqual([
      "2026-02-09", "2026-03-30", "2026-05-18", "2026-07-06",
      "2026-08-24", "2026-10-12", "2026-11-30",
    ]);
    expect(describeBlock(blocks[52])).toEqual([8, 4, "work", "2026-12-28", "2027-01-01"]);
  });
});

describe("2027", () => {
  const blocks = buildYear(2027);

  it("bases cycle 1 on Monday 28 December 2026, trimmed to 1 January", () => {
    expect(describeBlock(blocks[0])).toEqual([1, 1, "work", "2027-01-01", "2027-01-04"]);
    expect(describeBlock(blocks[1])).toEqual([1, 2, "work", "2027-01-04", "2027-01-11"]);
  });

  it("starts the first rest week on 8 February", () => {
    const rest = blocks.find((b) => b.type === "rest")!;
    expect(describeBlock(rest)).toEqual([1, 7, "rest", "2027-02-08", "2027-02-15"]);
  });

  it("has 8 cycles, the last cut off on 31 December", () => {
    expect(getTotalCycles(blocks)).toBe(8);
    expect(describeBlock(blocks[blocks.length - 1])).toEqual([8, 4, "work", "2027-12-27", "2028-01-01"]);
    expectFullCoverage(blocks, 2027);
  });
});

describe("2028", () => {
  const blocks = buildYear(2028);

  it("includes 29 February and has 8 cycles", () => {
    expect(getTotalCycles(blocks)).toBe(8);
    expectFullCoverage(blocks, 2028);
    const leapDay = getBlockForDate(new Date(2028, 1, 29), blocks)!;
    expect(describeBlock(leapDay)).toEqual([2, 3, "work", "2028-02-28", "2028-03-06"]);
  });
});

describe("current week at New Year", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ["Europe/Istanbul", -180, "2026-12-31T20:59:00Z", "2026-12-31T21:01:00Z"],
    ["America/New_York", 300, "2027-01-01T04:59:00Z", "2027-01-01T05:01:00Z"],
  ])("switches at local midnight in %s", (timeZone, offset, before, after) => {
    vi.stubEnv("TZ", timeZone);
    expect(new Date(before).getTimezoneOffset()).toBe(offset);

    const lastMinute = new Date(before);
    expect(day(lastMinute)).toBe("2026-12-31");
    expect(describeBlock(getBlockForDate(lastMinute, buildYear(2026))!)).toEqual([
      8, 4, "work", "2026-12-28", "2027-01-01",
    ]);
    expect(getBlockForDate(lastMinute, buildYear(2027))).toBeUndefined();

    const firstMinute = new Date(after);
    expect(day(firstMinute)).toBe("2027-01-01");
    expect(describeBlock(getBlockForDate(firstMinute, buildYear(2027))!)).toEqual([
      1, 1, "work", "2027-01-01", "2027-01-04",
    ]);
    expect(getBlockForDate(firstMinute, buildYear(2026))).toBeUndefined();
  });
});
