import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { click, goals, openApp, setUpApp, title } from "@/test/app";

const KEY = "hasSeenIntro";

setUpApp(new Date(2026, 5, 10, 12));

const step = () => document.querySelector<HTMLElement>("#calendar")!.dataset.intro;
const skipButton = () => screen.queryByRole("button", { name: "Skip animation" });

beforeEach(() => {
  localStorage.clear();
  return () => vi.unstubAllGlobals();
});

describe("the introduction on a first visit", () => {
  it("plays once and ends in the calendar", async () => {
    const { unmount } = await openApp();
    expect(step()).toBe("1");
    // Nothing waits for it: the title, the goals and the cycles are there from the start
    expect(title()).toBe("Your 2026 plan");
    expect(goals()).toHaveLength(8);
    expect(screen.getByRole("button", { name: /Open the weeks of cycle 4$/ })).toBeEnabled();
    expect(localStorage.getItem(KEY)).toBe("true");

    await waitFor(() => expect(step()).toBe("2"));
    await waitFor(() => expect(step()).toBe("3"));
    await waitFor(() => expect(step()).toBeUndefined(), { timeout: 5000 });
    expect(skipButton()).not.toBeInTheDocument();

    unmount();
    await openApp();
    expect(step()).toBeUndefined();
  });

  it.each([
    ["the button", () => click("Skip animation")],
    ["Escape", () => fireEvent.keyDown(document.body, { key: "Escape" })],
    ["a press on the calendar", () => fireEvent.pointerDown(document.querySelector(".plate")!)],
  ])("is skipped at once with %s", async (_, skip) => {
    await openApp();
    expect(step()).toBe("1");
    skip();
    expect(step()).toBeUndefined();
    expect(skipButton()).not.toBeInTheDocument();
  });

  it("hands the focus to the calendar when the button disappears", async () => {
    await openApp();
    act(() => skipButton()!.focus());
    click("Skip animation");
    expect(document.querySelector("#calendar")).toHaveFocus();
  });

  it("shows the finished year when less movement is wanted", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
    await openApp();
    expect(step()).toBeUndefined();
    click("Watch the year divide");
    expect(step()).toBeUndefined();
  });

  it("does not play when storage is unavailable", async () => {
    vi.stubGlobal("localStorage", undefined);
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    await openApp();
    expect(step()).toBeUndefined();
  });
});

describe("the introduction for a returning visitor", () => {
  it.each([
    ["cycle-names-2025", '{"3":"Launch"}'],
    ["cycle-names-2026", "{broken"],
    ["hasSeenCycleNamingHint", "true"],
    ["preferred-theme", "light"],
    ["preferred-locale", "en"],
    [KEY, "true"],
  ])("does not play when %s is stored", async (key, value) => {
    localStorage.setItem(key, value);
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    await openApp();
    expect(step()).toBeUndefined();
    expect(setItem).not.toHaveBeenCalledWith(KEY, expect.anything());
    expect(localStorage.getItem(key)).toBe(value);
  });

  it("ignores data of other apps on the same address", async () => {
    localStorage.setItem("something-else", "1");
    await openApp();
    expect(step()).toBe("1");
  });

  it("does not play in a deeper level", async () => {
    await openApp("?cycle=4");
    expect(step()).toBeUndefined();
    expect(skipButton()).not.toBeInTheDocument();
  });

  it("replays from the link under the year", async () => {
    localStorage.setItem(KEY, "true");
    await openApp();
    click("Watch the year divide");
    expect(step()).toBe("1");
    expect(window.scrollTo).toHaveBeenCalled();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    click("Skip animation");
    expect(step()).toBeUndefined();
  });
});
