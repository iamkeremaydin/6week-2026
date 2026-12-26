import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { agendaReady, click, goalNames, inCalendar, openApp, openFilters, plain, setUpApp, title, writeGoal } from "@/test/app";

/** Exactly what the version before multi-year support stored. */
const NAMES_2026 = '{"1":"Kickoff","8":"Yıl sonu"}';

setUpApp(new Date(2027, 0, 1, 12));

const yearSwitch = () => within(screen.getByRole("group", { name: "Year" }));

describe("saved cycle names", () => {
  it("keeps the 2026 value byte-identical while 2027 is edited", async () => {
    localStorage.setItem("cycle-names-2026", NAMES_2026);
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    await openApp();

    expect(title()).toBe("Your 2027 plan");
    expect(goalNames()[0]).toBe("");
    expect(localStorage.getItem("cycle-names-2027")).toBeNull();

    writeGoal(0, "New start");
    expect(goalNames()[0]).toBe("New start");
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"1":"New start"}');

    click("2026");
    expect(title()).toBe("Your 2026 plan");
    expect(goalNames()).toEqual(["Kickoff", "", "", "", "", "", "", "Yıl sonu"]);
    click("2027");
    expect(title()).toBe("Your 2027 plan");
    expect(goalNames()[0]).toBe("New start");

    expect(localStorage.getItem("cycle-names-2026")).toBe(NAMES_2026);
    // One edit, one write
    expect(setItem.mock.calls).toEqual([["cycle-names-2027", '{"1":"New start"}']]);
  });

  it("adds to the existing 2026 names when 2026 is edited", async () => {
    localStorage.setItem("cycle-names-2026", NAMES_2026);
    await openApp();
    click("2026");
    writeGoal(1, "Spring");
    expect(localStorage.getItem("cycle-names-2026")).toBe('{"1":"Kickoff","2":"Spring","8":"Yıl sonu"}');
    expect(localStorage.getItem("cycle-names-2027")).toBeNull();
  });

  it("leaves the names of years that are no longer shown untouched", async () => {
    localStorage.setItem("cycle-names-2025", '{"3":"Launch"}');
    localStorage.setItem("cycle-names-2028", '{"1":"Later"}');
    await openApp();
    writeGoal(0, "Now");
    click("2026");
    writeGoal(0, "Then");
    expect(localStorage.getItem("cycle-names-2025")).toBe('{"3":"Launch"}');
    expect(localStorage.getItem("cycle-names-2028")).toBe('{"1":"Later"}');
  });

  it.each(["{broken", "null", "[]", '"text"'])("leaves an unreadable value (%s) untouched", async (stored) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("cycle-names-2026", stored);
    await openApp();
    click("2026");
    writeGoal(2, `Kept for ${stored}`);
    expect(goalNames()[2]).toBe(`Kept for ${stored}`);
    expect(localStorage.getItem("cycle-names-2026")).toBe(stored);
  });

  it("works when storage is unavailable", async () => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    await openApp();
    click("2026");
    expect(title()).toBe("Your 2026 plan");
    writeGoal(0, "In memory");
    expect(goalNames()[0]).toBe("In memory");
  });
});

describe("displayed year", () => {
  it("moves to the new year when the tab regains focus", async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
    await openApp();
    expect(title()).toBe("Your 2026 plan");
    expect(screen.getByText(/Week 4 of cycle 8\./)).toBeInTheDocument();

    vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
    act(() => void window.dispatchEvent(new Event("focus")));
    // React may attach the focus listener just after the first paint; it then rereads the date itself
    await waitFor(() => expect(title()).toBe("Your 2027 plan"));
    expect(screen.getByText(/Week 1 of cycle 1\./)).toBeInTheDocument();
  });

  it("marks the current cycle and week only in the year that contains today", async () => {
    await openApp();
    expect(inCalendar().getByRole("heading", { name: /^Cycle 1\s*You are here$/ })).toBeInTheDocument();
    click("2026");
    expect(screen.queryByText("You are here")).not.toBeInTheDocument();
    expect(screen.getByText("2026 is over.")).toBeInTheDocument();

    click(/Open the weeks of cycle 1$/);
    expect(document.querySelector("#calendar [aria-current]")).toBeNull();
    click("Back: Your 2026 plan");
    await screen.findByRole("heading", { name: "Your 2026 plan" });
    click("2027");
    click(/Open the weeks of cycle 1$/);
    expect(plain(document.querySelector("#calendar [aria-current]"))).toMatch(/^Week 1: this week, 2 days left/);
  });

  it("keeps the month in the displayed year and returns to today", async () => {
    await openApp();
    click("See the days");
    expect(await screen.findByRole("heading", { name: "January 2027" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Today" })).not.toBeInTheDocument();
    click("2026");
    expect(title()).toBe("January 2026");
    click("Today");
    expect(title()).toBe("January 2027");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });

  it("lists the weeks of a past year in the agenda", async () => {
    await openApp("?view=agenda");
    await agendaReady();
    openFilters();
    const pastWeeks = screen.getByLabelText("Show past weeks");
    expect(pastWeeks).not.toBeChecked();
    expect(screen.getByRole("heading", { name: "Cycle 1" })).toBeInTheDocument();
    expect(inCalendar().getByText(/this week$/)).toBeInTheDocument();
    click("2026");
    expect(pastWeeks).toBeChecked();
    expect(plain(inCalendar().getAllByRole("listitem")[0])).toMatch(/^Week 1 January 1–4/);
    expect(inCalendar().queryByText(/this week$/i)).not.toBeInTheDocument();
    fireEvent.click(pastWeeks);
    expect(screen.getByText("All weeks that match the filter have passed.")).toBeInTheDocument();
  });

  it("labels the year controls in both languages", async () => {
    await openApp();
    expect(yearSwitch().getAllByRole("button").map(plain)).toEqual(["2026", "2027"]);
    click("Türkçe");
    const group = within(screen.getByRole("group", { name: "Yıl" }));
    expect(group.getByRole("button", { name: "2027" })).toHaveAttribute("aria-pressed", "true");
  });
});
