import { act, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { click, fields, names, openApp, plain, press, setUpApp, title, writeName } from "@/test/app";

/** Exactly what the version before multi-year support stored. */
const NAMES_2026 = '{"1":"Kickoff","8":"Yıl sonu"}';

setUpApp(new Date(2027, 0, 1, 12));

describe("saved cycle names", () => {
  it("keeps the 2026 value byte-identical while 2027 is edited", async () => {
    localStorage.setItem("cycle-names-2026", NAMES_2026);
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    await openApp();

    expect(title()).toBe("2027");
    expect(names()[0]).toBe("");
    expect(localStorage.getItem("cycle-names-2027")).toBeNull();

    writeName(0, "New start");
    expect(names()[0]).toBe("New start");
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"1":"New start"}');

    click("2026");
    expect(names()).toEqual(["Kickoff", "", "", "", "", "", "", "Yıl sonu"]);
    // Looking at a name and leaving it is no edit
    act(() => fields()[0].focus());
    press("Enter");
    click("2027");
    expect(names()[0]).toBe("New start");

    expect(localStorage.getItem("cycle-names-2026")).toBe(NAMES_2026);
    // One edit, one write
    expect(setItem.mock.calls).toEqual([["cycle-names-2027", '{"1":"New start"}']]);
  });

  it("adds to the existing 2026 names when 2026 is edited", async () => {
    localStorage.setItem("cycle-names-2026", NAMES_2026);
    await openApp();
    click("2026");
    writeName(1, "Spring");
    expect(localStorage.getItem("cycle-names-2026")).toBe('{"1":"Kickoff","2":"Spring","8":"Yıl sonu"}');
    expect(localStorage.getItem("cycle-names-2027")).toBeNull();
  });

  it("leaves the names of years that are no longer shown untouched", async () => {
    localStorage.setItem("cycle-names-2025", '{"3":"Launch"}');
    localStorage.setItem("cycle-names-2028", '{"1":"Later"}');
    await openApp();
    writeName(0, "Now");
    click("2026");
    writeName(0, "Then");
    expect(localStorage.getItem("cycle-names-2025")).toBe('{"3":"Launch"}');
    expect(localStorage.getItem("cycle-names-2028")).toBe('{"1":"Later"}');
  });

  it.each(["{broken", "null", "[]", '"text"'])("leaves an unreadable value (%s) untouched", async (stored) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("cycle-names-2026", stored);
    await openApp();
    click("2026");
    writeName(2, `Kept for ${stored}`);
    expect(names()[2]).toBe(`Kept for ${stored}`);
    writeName(2, "");
    expect(names()[2]).toBe("");
    expect(localStorage.getItem("cycle-names-2026")).toBe(stored);
  });

  it("come with a notice when the stored value cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("cycle-names-2026", "{broken");
    await openApp("?year=2026");
    for (const view of ["Month", "Agenda", "Year"]) {
      expect(screen.getByText(/^The saved cycle names for 2026 can’t be read\./)).toBeInTheDocument();
      click(view);
    }
    click("2027");
    expect(screen.queryByText(/can’t be read/)).not.toBeInTheDocument();
  });

  it("works when storage is unavailable", async () => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    await openApp();
    click("2026");
    writeName(0, "In memory");
    expect(names()[0]).toBe("In memory");
    expect(screen.getByText(/^Your browser isn’t saving data\./)).toBeInTheDocument();
  });
});

describe("settings", () => {
  it("start dark and keep the chosen theme", async () => {
    const { unmount } = await openApp();
    expect(document.documentElement.dataset.theme).toBe("dark");
    click("Use light theme");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem("preferred-theme")).toBe("light");
    unmount();
    await openApp();
    expect(document.documentElement.dataset.theme).toBe("light");
    click("Use dark theme");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it.each(["", "?cycle=2", "?view=month", "?view=agenda"])("switch the language of the page and its controls: %s", async (search) => {
    await openApp(search);
    click("Türkçe");
    expect(document.documentElement.lang).toBe("tr");
    expect(document.title).toBe("6+1 Haftalık Döngü Takvimi");
    // Next.js does this after the first render
    document.title = "6+1 Week Cycle Calendar 2026 and 2027: 8 Cycles a Year";
    await waitFor(() => expect(document.title).toBe("6+1 Haftalık Döngü Takvimi"));
    expect(localStorage.getItem("preferred-locale")).toBe("tr");
    expect(screen.getByRole("button", { name: "Açık temaya geç" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ajanda" })).toBeInTheDocument();
    expect(screen.getAllByRole("textbox")[0]).toHaveAttribute("placeholder", expect.stringMatching(/döngüye bir ad yaz$/));
  });

  it("color the ground in a rest week only", async () => {
    const { unmount } = await openApp();
    expect(document.documentElement.dataset.week).toBe("work");
    unmount();
    vi.setSystemTime(new Date(2027, 6, 7, 12));
    await openApp();
    expect(document.documentElement.dataset.week).toBe("rest");
  });
});
