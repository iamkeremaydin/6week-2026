import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { click, fields, names, openApp, plain, press, setUpApp, title, writeName } from "@/test/app";

// Thursday of week 3 in cycle 4 of 2027
setUpApp(new Date(2027, 5, 10, 12));

const KEY = "cycle-names-2027";
const NAMES = '{"1":"Kickoff","3":"Işık ve gölge","8":"Yıl sonu 🎉"}';
/** Everything else that the app has ever stored, none of it written the way it would be today. */
const OTHERS = {
  "cycle-names-2026": '{ "3": "Yaz planı",  "1":"Kickoff" }',
  "preferred-locale": "en",
  "preferred-theme": "light",
  hasSeenIntro: "true",
};

const storeAll = (names?: string) => {
  for (const [key, value] of Object.entries(OTHERS)) localStorage.setItem(key, value);
  if (names) localStorage.setItem(KEY, names);
};
const others = () => Object.fromEntries(Object.keys(OTHERS).map((key) => [key, localStorage.getItem(key)]));
const resetButton = () => screen.queryByRole("button", { name: /^Reset 20/ });
const question = () => screen.getByRole("group", { name: /stay\.$/ });
const answer = (name: string) => fireEvent.click(within(question()).getByRole("button", { name }));
const status = () => plain(screen.getByRole("status"));
const note = () => screen.queryByText(/^What you write is stored only in this browser\./);

describe("the link to the code", () => {
  const expectLink = (name: string) => {
    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", "https://github.com/iamkeremaydin/6week-2026");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
  };

  it("opens a new tab and says so, in both languages", async () => {
    await openApp();
    expectLink("Open source, code on GitHub (opens in a new tab)");
    click(/Türkçe/);
    await waitFor(() => expectLink("Açık kaynak, kodu GitHub'da (yeni sekmede açılır)"));
  });

  it("stands in the year view only, also beside the reset", async () => {
    storeAll(NAMES);
    await openApp();
    expect(resetButton()).toBeInTheDocument();
    expectLink("Open source, code on GitHub (opens in a new tab)");
    for (const view of ["Month", "Agenda"]) {
      click(view);
      expect(screen.queryByRole("link", { name: /GitHub/ })).not.toBeInTheDocument();
    }
  });
});

describe("the note about the data", () => {
  it("stands in the year view only", async () => {
    await openApp();
    expect(note()).toBeInTheDocument();
    for (const view of ["Month", "Agenda"]) {
      click(view);
      expect(note()).not.toBeInTheDocument();
    }
  });

  it("is not shown when it would be wrong, because the browser stores nothing", async () => {
    await openApp();
    const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    writeName(0, "Kickoff");
    expect(note()).not.toBeInTheDocument();
    expect(screen.getByText(/isn’t saving data/)).toBeInTheDocument();
    click("Reset 2027 names");
    answer("Reset");
    expect(names()[0]).toBe("");
    blocked.mockRestore();
    expect(note()).toBeInTheDocument();
  });
});

describe("resetting a year", () => {
  it("is offered only while the year on screen has names", async () => {
    storeAll();
    await openApp();
    expect(resetButton()).not.toBeInTheDocument();
    writeName(0, "Kickoff");
    expect(resetButton()).toHaveTextContent("Reset 2027 names");
    writeName(0, "");
    expect(resetButton()).not.toBeInTheDocument();
    click("2026");
    expect(resetButton()).toHaveTextContent("Reset 2026 names");
  });

  it("asks first, and changes nothing when canceled", async () => {
    storeAll(NAMES);
    await openApp();
    click("Reset 2027 names");
    expect(question()).toHaveAccessibleName("3 names for 2027 will be removed. The names for 2026 stay.");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveAccessibleDescription(/^3 names for 2027/);
    answer("Cancel");
    expect(resetButton()).toHaveFocus();

    click("Reset 2027 names");
    press("Escape");
    expect(resetButton()).toHaveFocus();
    expect(localStorage.getItem(KEY)).toBe(NAMES);
    expect(others()).toEqual(OTHERS);
  });

  it("removes the names of that year only, and undo restores every one", async () => {
    storeAll(NAMES);
    await openApp();
    const before = names();
    click("Reset 2027 names");
    answer("Reset");
    expect(names()).toEqual(Array(8).fill(""));
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(others()).toEqual(OTHERS);
    expect(status()).toMatch(/^3 names for 2027 were removed\./);
    expect(resetButton()).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();

    click("Undo");
    expect(names()).toEqual(before);
    expect(localStorage.getItem(KEY)).toBe(NAMES);
    expect(others()).toEqual(OTHERS);
    expect(status()).toBe("");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });

  it("can be undone from the other year", async () => {
    storeAll(NAMES);
    await openApp();
    click("Reset 2027 names");
    answer("Reset");
    click("2026");
    click("Undo");
    expect(title()).toBe("2026");
    expect(localStorage.getItem(KEY)).toBe(NAMES);
    expect(others()).toEqual(OTHERS);
  });

  it("does not undo over names that were written since", async () => {
    storeAll(NAMES);
    await openApp();
    click("Reset 2027 names");
    answer("Reset");
    localStorage.setItem(KEY, '{"3":"From another tab"}');
    act(() => void window.dispatchEvent(new StorageEvent("storage", { key: KEY })));
    click("Undo");
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ ...JSON.parse(NAMES), 3: "From another tab" });
  });

  it("includes what is still being written", async () => {
    storeAll('{"1":"Kickoff"}');
    await openApp();
    act(() => fields()[1].focus());
    fireEvent.change(fields()[1], { target: { value: "Draft" } });
    click("Reset 2027 names");
    expect(question()).toHaveAccessibleName(/^2 names/);
    answer("Reset");
    act(() => (document.activeElement as HTMLElement).blur());
    expect(names()).toEqual(Array(8).fill(""));
    expect(localStorage.getItem(KEY)).toBeNull();
    click("Undo");
    expect(localStorage.getItem(KEY)).toBe('{"1":"Kickoff","2":"Draft"}');
  });

  it("stops asking when the year changes, or when another tab removes the names", async () => {
    storeAll(NAMES);
    await openApp();
    click("Reset 2027 names");
    click("2026");
    expect(resetButton()).toHaveTextContent("Reset 2026 names");
    click("2027");
    click("Reset 2027 names");
    localStorage.removeItem(KEY);
    act(() => void window.dispatchEvent(new StorageEvent("storage", { key: KEY })));
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
  });

  it.each(['{"1":"Kick', "", "null", '["Kickoff"]'])("is the way out of damaged data: %j", async (damaged) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    storeAll();
    localStorage.setItem(KEY, damaged);
    await openApp();
    expect(screen.getByText(/can’t be read/)).toBeInTheDocument();
    click("Reset 2027 names");
    expect(question()).toHaveAccessibleName(
      "The saved names for 2027 are damaged and can’t be recovered. Resetting deletes them. The names for 2026 stay."
    );
    answer("Cancel");
    expect(localStorage.getItem(KEY)).toBe(damaged);

    click("Reset 2027 names");
    answer("Reset");
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(others()).toEqual(OTHERS);
    expect(status()).toBe("The damaged names for 2027 were deleted.");
    // There is nothing to bring back
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(screen.queryByText(/can’t be read/)).not.toBeInTheDocument();
    writeName(0, "Kickoff");
    expect(localStorage.getItem(KEY)).toBe('{"1":"Kickoff"}');
  });

  it("brings back what was written beside damaged data", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    storeAll('{"1":"Kick');
    await openApp();
    writeName(4, "Since then");
    click("Reset 2027 names");
    expect(question()).toHaveAccessibleName(/Resetting deletes them, and the name you added since\./);
    answer("Reset");
    expect(names()[4]).toBe("");
    click("Undo");
    expect(localStorage.getItem(KEY)).toBe('{"5":"Since then"}');
  });

  it("speaks Turkish too", async () => {
    storeAll(NAMES);
    await openApp();
    click(/Türkçe/);
    await waitFor(() => expect(screen.getByRole("button", { name: "2027 adlarını sıfırla" })).toBeInTheDocument());
    expect(screen.getByText(/^Yazdıkların yalnızca bu tarayıcıda saklanır\./)).toBeInTheDocument();
    click("2027 adlarını sıfırla");
    expect(screen.getByText("2027 için yazdığın 3 ad silinecek. 2026 adları olduğu gibi kalacak.")).toBeInTheDocument();
    click("Sıfırla");
    expect(status()).toMatch(/^2027 için yazdığın 3 ad silindi\./);
  });
});
