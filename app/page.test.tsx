import { act, configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { LazyMotion, domAnimation } from "motion/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import Home from "./page";

// Views load lazily, which can take over the default second on a busy machine
configure({ asyncUtilTimeout: 10_000 });
vi.setConfig({ testTimeout: 30_000 });

/** Exactly what the version before multi-year support stored. */
const NAMES_2026 = '{"1":"Kickoff","8":"Yıl sonu"}';

const status = () => screen.getByRole("status").textContent;
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const cycleButton = (index: number) => screen.findAllByTitle("Click to edit cycle name").then((all) => all[index]);

async function openApp() {
  const app = render(
    <LanguageProvider>
      <LazyMotion features={domAnimation} strict>
        <Home />
      </LazyMotion>
    </LanguageProvider>
  );
  await screen.findAllByTitle(/Click to edit cycle name|Döngü adını düzenlemek/);
  return app;
}

async function rename(index: number, name: string) {
  fireEvent.click(await cycleButton(index));
  const input = screen.getByPlaceholderText(/Enter cycle name/);
  fireEvent.change(input, { target: { value: name } });
  fireEvent.keyDown(input, { key: "Enter" });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2027, 0, 1, 12));
  // jsdom has neither of these
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  Element.prototype.scrollIntoView = vi.fn();
  localStorage.clear();
  localStorage.setItem("preferred-locale", "en");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("saved cycle names", () => {
  it("keeps the 2026 value byte-identical while 2027 is edited", async () => {
    localStorage.setItem("cycle-names-2026", NAMES_2026);
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    await openApp();

    expect(status()).toBe("2027");
    expect(await cycleButton(0)).toHaveTextContent("Cycle 1");
    expect(localStorage.getItem("cycle-names-2027")).toBeNull();

    await rename(0, "New start");
    expect(await cycleButton(0)).toHaveTextContent("New start");
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"1":"New start"}');

    click("Previous year");
    expect(status()).toBe("2026");
    expect(await cycleButton(0)).toHaveTextContent("Kickoff");
    expect(await cycleButton(7)).toHaveTextContent("Yıl sonu");
    click("Previous year");
    expect(await cycleButton(0)).toHaveTextContent("Cycle 1");
    click("Next year");
    click("Next year");
    expect(status()).toBe("2027");
    expect(await cycleButton(0)).toHaveTextContent("New start");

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
    expect(await cycleButton(2)).toHaveTextContent(`Kept for ${stored}`);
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
    expect(await cycleButton(0)).toHaveTextContent("In memory");
  });
});

describe("displayed year", () => {
  it("moves to the new year when the tab regains focus", async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
    await openApp();
    expect(status()).toBe("2026");
    expect(screen.getByText("Currently in cycle #8")).toBeInTheDocument();

    vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
    act(() => void window.dispatchEvent(new Event("focus")));
    // React may attach the focus listener just after the first paint; it then rereads the date itself
    await waitFor(() => expect(status()).toBe("2027"));
    expect(screen.getByText("Currently in cycle #1")).toBeInTheDocument();
  });

  it("marks a current cycle only in the year that contains today", async () => {
    await openApp();
    expect(await screen.findByText("CURRENT")).toBeInTheDocument();
    click("Previous year");
    await waitFor(() => expect(screen.queryByText("CURRENT")).not.toBeInTheDocument());
    expect(screen.queryByText(/Currently in cycle/)).not.toBeInTheDocument();
    click("Today");
    expect(status()).toBe("2027");
    expect(screen.getByText("CURRENT")).toBeInTheDocument();
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("keeps the month view in the displayed year and returns to today", async () => {
    await openApp();
    click(/^Month/); // the label is rendered twice, for mobile and desktop
    expect(await screen.findByRole("heading", { name: "January 2027" })).toBeInTheDocument();
    click("Previous year");
    expect(await screen.findByRole("heading", { name: "January 2026" })).toBeInTheDocument();
    click("Today");
    expect(await screen.findByRole("heading", { name: "January 2027" })).toBeInTheDocument();
  });

  it("lists the weeks of a past year in the agenda", async () => {
    await openApp();
    click(/^Agenda/);
    const pastWeeks = await screen.findByLabelText("Show Past Weeks");
    expect(pastWeeks).not.toBeChecked();
    expect(screen.getByRole("heading", { name: "Week 1 of Cycle 1" })).toBeInTheDocument();
    click("Previous year");
    expect(pastWeeks).toBeChecked();
    expect(screen.getByText("Jan 1 - Jan 4, 2026")).toBeInTheDocument();
    expect(screen.queryByText("Current")).not.toBeInTheDocument();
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
