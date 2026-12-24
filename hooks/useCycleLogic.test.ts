import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useCycleLogic } from "./useCycleLogic";

const render = (year: number, workWeeks: number) =>
  renderHook(
    ({ year }) => useCycleLogic({ year, cycleStartDate: new Date(year, 0, 1), workWeeks }),
    { initialProps: { year } }
  );

describe("single-cycle filter", () => {
  it("resets when the displayed year has no such cycle", () => {
    // With 53-week cycles only a leap year starting on a Sunday, such as 2040, reaches cycle 2
    const { result, rerender } = render(2040, 52);
    act(() => result.current.setFilterOptions({ blockType: "work", cycleNumber: 2 }));
    expect(result.current.filteredBlocks).toHaveLength(1);

    rerender({ year: 2041 });
    expect(result.current.filterOptions).toEqual({ blockType: "work", cycleNumber: undefined });
    expect(result.current.filteredBlocks.length).toBeGreaterThan(1);
  });

  it("stays when the cycle exists in the displayed year", () => {
    const { result, rerender } = render(2026, 6);
    act(() => result.current.setFilterOptions({ blockType: "all", cycleNumber: 8 }));
    rerender({ year: 2027 });
    expect(result.current.filterOptions.cycleNumber).toBe(8);
  });
});
