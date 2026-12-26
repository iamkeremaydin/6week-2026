import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { click, fields, names, openApp, press, setUpApp, title, writeName } from "@/test/app";

// Thursday of week 3 in cycle 4 of 2027
setUpApp(new Date(2027, 5, 10, 12));

const KEYS = { 2026: "cycle-names-2026", 2027: "cycle-names-2027" };
// Not how the app would write it, so that any rewriting shows
const STORED = { 2026: '{ "3": "Yaz planı",  "1":"Kickoff" }', 2027: '{ "3":"Işık ve gölge" , "8":"Yıl sonu"}' };

const stored = (year: 2026 | 2027) => localStorage.getItem(KEYS[year]);
const store = (values: Partial<typeof STORED>) =>
  Object.entries(values).forEach(([year, value]) => localStorage.setItem(`cycle-names-${year}`, value));

/** Writes without Enter and without leaving the field. */
function draft(index: number, text: string) {
  act(() => fields()[index].focus());
  fireEvent.change(fields()[index], { target: { value: text } });
}

/** What a browser does when another tab stores something. */
function storeInOtherTab(year: 2026 | 2027, value: string) {
  localStorage.setItem(KEYS[year], value);
  act(() => void window.dispatchEvent(new StorageEvent("storage", { key: KEYS[year], newValue: value })));
}

describe.each([
  [2026, 2027],
  [2027, 2026],
] as const)("a name for %i", (year, other) => {
  it(`never appears in ${other} and leaves its stored value as it is`, async () => {
    store({ [other]: STORED[other] });
    await openApp(`?year=${year}`);
    writeName(2, "Only here");
    expect(stored(year)).toBe('{"3":"Only here"}');
    expect(stored(other)).toBe(STORED[other]);
    for (const view of ["Month", "Agenda", "Year"]) {
      click(view);
      click(`${other}`);
      expect(names()).not.toContain("Only here");
      click(`${year}`);
    }
    writeName(2, "");
    expect(stored(year)).toBe("{}");
    expect(stored(other)).toBe(STORED[other]);
  });

  it(`stays readable and writable while the data of ${other} is damaged`, async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    store({ [other]: '{"1":"Kick' });
    await openApp(`?year=${year}`);
    expect(screen.queryByText(/can’t be read/)).not.toBeInTheDocument();
    writeName(0, "Kickoff");
    expect(stored(year)).toBe('{"1":"Kickoff"}');
    click(`${other}`);
    expect(screen.getByText(/can’t be read/)).toBeInTheDocument();
    writeName(0, "Lost later");
    click(`${year}`);
    expect(names()[0]).toBe("Kickoff");
    expect(stored(other)).toBe('{"1":"Kick');
    expect(stored(year)).toBe('{"1":"Kickoff"}');
    // Names that could not be stored stay in memory until they can be. The next test starts without them.
    localStorage.clear();
    click(`${other}`);
    writeName(0, "Stored after all");
  });
});

describe("changing the year while writing", () => {
  it("keeps the text for its own year after a click or the keyboard", async () => {
    store({ 2026: STORED[2026] });
    await openApp();
    draft(2, "Written in 2027");
    // Both move the focus to the button before they press it
    act(() => screen.getByRole("button", { name: "2026" }).focus());
    click("2026");
    expect(names()[2]).toBe("Yaz planı");
    expect(stored(2027)).toBe('{"3":"Written in 2027"}');
    expect(stored(2026)).toBe(STORED[2026]);
  });

  it("keeps the text for its own year after the back button", async () => {
    store({ 2027: STORED[2027] });
    await openApp();
    click("Month");
    click("2026");
    draft(0, "Written in 2026");
    act(() => window.history.back());
    await waitFor(() => expect(title()).toBe("2027"));
    expect(names()).not.toContain("Written in 2026");
    expect(Object.values(JSON.parse(stored(2026)!))).toEqual(["Written in 2026"]);
    expect(stored(2027)).toBe(STORED[2027]);
  });

  it("restores a removed name to its own year", async () => {
    store(STORED);
    await openApp();
    writeName(2, "");
    click("2026");
    click("Undo");
    expect(names()[2]).toBe("Yaz planı");
    expect(stored(2026)).toBe(STORED[2026]);
    expect(JSON.parse(stored(2027)!)).toEqual(JSON.parse(STORED[2027]));
  });

  it("keeps the text when the page is loaded again", async () => {
    store({ 2026: STORED[2026] });
    const { unmount } = await openApp();
    draft(4, "Before the reload");
    fireEvent(window, new Event("pagehide"));
    unmount();
    await openApp();
    expect(names()[4]).toBe("Before the reload");
    expect(stored(2026)).toBe(STORED[2026]);
  });

  // A screen reader presses a button without moving the focus
  it("keeps the text when the field never loses the focus", async () => {
    store({ 2026: STORED[2026] });
    await openApp();
    draft(2, "Written in 2027");
    click("2026");
    expect(names()[2]).toBe("Yaz planı");
    expect(stored(2027)).toBe('{"3":"Written in 2027"}');
    expect(stored(2026)).toBe(STORED[2026]);
  });

  it("keeps the text for 2026 when 2027 begins", async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
    store(STORED);
    await openApp();
    expect(title()).toBe("2026");
    draft(6, "Last hours");
    vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    // The new day waits until the field is left
    expect(title()).toBe("2026");
    expect(fields()[6]).toHaveValue("Last hours");
    act(() => fields()[6].blur());
    await waitFor(() => expect(title()).toBe("2027"));
    expect(JSON.parse(stored(2026)!)).toEqual({ ...JSON.parse(STORED[2026]), 7: "Last hours" });
    expect(stored(2027)).toBe(STORED[2027]);
  });
});

describe("two tabs", () => {
  it("on different years write only their own", async () => {
    await openApp();
    draft(0, "Here");
    storeInOtherTab(2026, STORED[2026]);
    press("Enter");
    expect(stored(2027)).toBe('{"1":"Here"}');
    expect(stored(2026)).toBe(STORED[2026]);
  });

  it("on the same year keep each other's names", async () => {
    await openApp();
    draft(0, "Here");
    storeInOtherTab(2027, '{"2":"There"}');
    expect(names().slice(0, 2)).toEqual(["Here", "There"]);
    press("Enter");
    expect(stored(2027)).toBe('{"1":"Here","2":"There"}');
  });

  it("do not bring back an older name that was typed but not changed", async () => {
    store({ 2027: '{"1":"Older"}' });
    await openApp();
    draft(0, "Older!");
    draft(0, "Older");
    storeInOtherTab(2027, '{"1":"Newer"}');
    act(() => fields()[0].blur());
    expect(names()[0]).toBe("Newer");
    expect(stored(2027)).toBe('{"1":"Newer"}');
  });

  it("do not replace a newer name by undoing", async () => {
    store({ 2027: '{"1":"Older"}' });
    await openApp();
    writeName(0, "");
    storeInOtherTab(2027, '{"1":"Newer"}');
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(names()[0]).toBe("Newer");
    expect(stored(2027)).toBe('{"1":"Newer"}');
  });

  it("do not replace newer names after the browser refused to store", async () => {
    store({ 2027: '{"1":"Older","2":"Older"}' });
    await openApp();
    const full = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    writeName(2, "Not stored yet");
    writeName(3, "Mine");
    full.mockRestore();
    storeInOtherTab(2027, '{"1":"Newer","4":"Newer"}');
    expect(names().slice(0, 4)).toEqual(["Newer", "", "Not stored yet", "Newer"]);
    writeName(4, "Stored");
    expect(JSON.parse(stored(2027)!)).toEqual({ 1: "Newer", 3: "Not stored yet", 4: "Newer", 5: "Stored" });
  });
});
