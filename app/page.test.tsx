import { act, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { click, cycleName, inCalendar, openApp, plain, rename, setUpApp, status } from "@/test/app";

/** Exactly what the version before multi-year support stored. */
const NAMES_2026 = '{"1":"Kickoff","8":"Yıl sonu"}';

setUpApp(new Date(2027, 0, 1, 12));

describe("saved cycle names", () => {
  it("keeps the 2026 value byte-identical while 2027 is edited", async () => {
    localStorage.setItem("cycle-names-2026", NAMES_2026);
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    await openApp();

    expect(status()).toBe("2027");
    expect(await cycleName(0)).toBe("Cycle 1");
    expect(localStorage.getItem("cycle-names-2027")).toBeNull();

    await rename(0, "New start");
    expect(await cycleName(0)).toBe("New start");
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"1":"New start"}');

    click("Previous year");
    expect(status()).toBe("2026");
    expect(await cycleName(0)).toBe("Kickoff");
    expect(await cycleName(7)).toBe("Yıl sonu");
    click("Previous year");
    expect(await cycleName(0)).toBe("Cycle 1");
    click("Next year");
    click("Next year");
    expect(status()).toBe("2027");
    expect(await cycleName(0)).toBe("New start");

    expect(localStorage.getItem("cycle-names-2026")).toBe(NAMES_2026);
    // One edit, one write
    expect(setItem.mock.calls).toEqual([["cycle-names-2027", '{"1":"New start"}']]);
  });

  it("adds to the existing 2026 names when 2026 is edited", async () => {
    localStorage.setItem("cycle-names-2026", NAMES_2026);
    await openApp();
    click("Previous year");
    await rename(1, "Spring");
    expect(localStorage.getItem("cycle-names-2026")).toBe('{"1":"Kickoff","2":"Spring","8":"Yıl sonu"}');
    expect(localStorage.getItem("cycle-names-2027")).toBeNull();
  });

  it.each(["{broken", "null", "[]", '"text"'])("leaves an unreadable value (%s) untouched", async (stored) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("cycle-names-2025", stored);
    await openApp();
    click("Previous year");
    click("Previous year");
    await rename(2, `Kept for ${stored}`);
    expect(await cycleName(2)).toBe(`Kept for ${stored}`);
    expect(localStorage.getItem("cycle-names-2025")).toBe(stored);
  });

  it("works when storage is unavailable", async () => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    await openApp();
    click("Next year");
    expect(status()).toBe("2028");
    await rename(0, "In memory");
    expect(await cycleName(0)).toBe("In memory");
  });
});

describe("displayed year", () => {
  it("moves to the new year when the tab regains focus", async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
    await openApp();
    expect(status()).toBe("2026");
    expect(screen.getByText(/Week 4 of cycle 8\.$/)).toBeInTheDocument();

    vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
    act(() => void window.dispatchEvent(new Event("focus")));
    // React may attach the focus listener just after the first paint; it then rereads the date itself
    await waitFor(() => expect(status()).toBe("2027"));
    expect(screen.getByText(/Week 1 of cycle 1\.$/)).toBeInTheDocument();
  });

  it("marks the current week only in the year that contains today", async () => {
    const { container } = await openApp();
    const currentWeek = () => container.querySelector("#calendar [aria-current]");
    expect(currentWeek()).toHaveAccessibleName(/This is the current week/);
    click("Previous year");
    expect(status()).toBe("2026");
    expect(currentWeek()).toBeNull();
    // The sentence is about today, whichever year is on screen
    expect(plain(document.querySelector(".now"))).toBe("Rest starts in 38 days: February 8–14. This is a work week. Week 1 of cycle 1.");
    click("Today");
    expect(status()).toBe("2027");
    expect(currentWeek()).not.toBeNull();
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("keeps the month view in the displayed year and returns to today", async () => {
    await openApp();
    click("Month");
    expect(await screen.findByRole("heading", { name: "January 2027" })).toBeInTheDocument();
    click("Previous year");
    expect(await screen.findByRole("heading", { name: "January 2026" })).toBeInTheDocument();
    click("Today");
    expect(await screen.findByRole("heading", { name: "January 2027" })).toBeInTheDocument();
  });

  it("lists the weeks of a past year in the agenda", async () => {
    await openApp();
    click("Agenda");
    const pastWeeks = await screen.findByLabelText("Show past weeks");
    expect(pastWeeks).not.toBeChecked();
    expect(screen.getByRole("heading", { name: "Cycle 1" })).toBeInTheDocument();
    expect(inCalendar().getByText("This week")).toBeInTheDocument();
    click("Previous year");
    expect(pastWeeks).toBeChecked();
    expect(plain(inCalendar().getAllByRole("listitem")[0])).toMatch(/^January 1–4 Week 1/);
    expect(inCalendar().queryByText("This week")).not.toBeInTheDocument();
  });

  it("labels the year controls in Turkish", async () => {
    localStorage.setItem("preferred-locale", "tr");
    await openApp();
    const group = within(screen.getByRole("group", { name: "Yıl" }));
    for (const name of ["Önceki yıl", "Sonraki yıl", "Bugün"]) {
      expect(group.getByRole("button", { name })).toBeInTheDocument();
    }
  });
});
