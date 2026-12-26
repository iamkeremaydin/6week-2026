import { act, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { click, openApp, plain, setUpApp, title, writeName } from "@/test/app";

setUpApp(new Date(2027, 0, 1, 12));

describe("the year the calendar opens on", () => {
  it.each([
    [2024, 2026],
    [2026, 2026],
    [2027, 2027],
    [2030, 2027],
  ])("in %i is %i", async (now, shown) => {
    vi.setSystemTime(new Date(now, 5, 10, 12));
    await openApp();
    expect(title()).toBe(`${shown}`);
  });

  it.each([
    ["on the last day of cycle 7", new Date(2026, 11, 6, 12), "", undefined, "2026"],
    ["on the first day of cycle 8", new Date(2026, 11, 7, 12), "", undefined, "2027"],
    ["with a name for 2026", new Date(2026, 11, 26, 12), "", '{"8":"Yıl sonu"}', "2026"],
    ["with removed names only", new Date(2026, 11, 26, 12), "", "{}", "2027"],
    ["with an address that names the year", new Date(2026, 11, 26, 12), "?year=2026", undefined, "2026"],
    ["in the last cycle of 2027", new Date(2027, 11, 26, 12), "", undefined, "2027"],
  ])("%s", async (_, now, search, stored, shown) => {
    vi.setSystemTime(now);
    if (stored) localStorage.setItem("cycle-names-2026", stored);
    await openApp(search);
    expect(title()).toBe(shown);
  });

  it("stays the year of the day for a saved cycle without a year", async () => {
    vi.setSystemTime(new Date(2026, 11, 26, 12));
    await openApp("?cycle=3");
    expect(screen.getByRole("button", { name: "2026" })).toHaveAttribute("aria-pressed", "true");
  });

  it("does not change while names are written, and then stands in the address", async () => {
    vi.setSystemTime(new Date(2026, 11, 26, 12));
    await openApp();
    click("2026");
    expect(window.location.search).toBe("?year=2026");
    writeName(7, "Last days");
    expect(title()).toBe("2026");
    click("2027");
    expect(title()).toBe("2027");
    expect(window.location.search).toBe("?year=2027");
  });

  it("moves to the new year when the tab regains focus", async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
    localStorage.setItem("cycle-names-2026", '{"1":"Kickoff"}');
    await openApp();
    expect(title()).toBe("2026");
    vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
    act(() => void window.dispatchEvent(new Event("focus")));
    // React may attach the focus listener just after the first paint; it then rereads the date itself
    await waitFor(() => expect(title()).toBe("2027"));
    expect(screen.getByRole("img", { name: /This week is week 1\./ })).toBeInTheDocument();
  });

  it("is one of two, not even the address leads to others", async () => {
    await openApp("?year=2028");
    expect(title()).toBe("2027");
    const options = within(screen.getByRole("group", { name: "Choose a year" })).getAllByRole("button");
    expect(options.map(plain)).toEqual(["2026", "2027"]);
  });
});
