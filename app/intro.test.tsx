import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { click, openApp, setUpApp } from "@/test/app";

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
    // Nothing waits for it: the promise and the current week are there from the start
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("A whole year, 8 short cycles.");
    expect(screen.getByRole("button", { name: /This is the current week/ })).toBeEnabled();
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
    ["a press on the calendar", () => fireEvent.pointerDown(document.querySelector(".cycle-toggle")!)],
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

  it("replays from the explanation, in the year view", async () => {
    vi.stubGlobal("scrollTo", vi.fn());
    localStorage.setItem(KEY, "true");
    await openApp();
    click("Agenda");
    await screen.findByLabelText("Show past weeks");
    click("Watch the year divide");
    expect(step()).toBe("1");
    expect(window.scrollTo).toHaveBeenCalled();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(await screen.findByRole("heading", { name: "Year 2026" })).toBeInTheDocument();
    click("Skip animation");
    expect(step()).toBeUndefined();
  });
});
