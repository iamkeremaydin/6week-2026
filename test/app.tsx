import { act, configure, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { AddressGate } from "@/components/AddressGate";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { receiveNames } from "@/lib/transfer";
import Home from "@/app/page";
import { localePreference } from "@/lib/preferences";

/** Sets the clock and storage for tests that render the whole page. Only the date is faked. */
export function setUpApp(now: Date) {
  // The default second can be too short on a busy machine
  configure({ asyncUtilTimeout: 10_000 });
  vi.setConfig({ testTimeout: 30_000 });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
    // Missing in jsdom
    Element.prototype.scrollIntoView = vi.fn();
    window.scrollTo = vi.fn();
    // jsdom hides every popover and cannot open one
    HTMLElement.prototype.showPopover = function () {
      this.style.display = "block";
    };
    // The address holds the place in the calendar
    window.history.replaceState(null, "", "/");
    localStorage.clear();
    // Also forgets a choice that a test with blocked storage kept in memory
    localePreference.set("en");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });
}

/** Renders the page the way the layout and `instrumentation-client.ts` do. */
export function renderApp() {
  receiveNames();
  return render(
    <AddressGate>
      <LanguageProvider>
        <Home />
      </LanguageProvider>
    </AddressGate>
  );
}

/** Opens the page, at an address such as "?year=2027&cycle=3" if one is given. */
export async function openApp(search?: string) {
  if (search) window.history.replaceState(null, "", `/${search}`);
  const app = renderApp();
  await screen.findByRole("heading", { level: 1 });
  return app;
}

/** Text without the invisible characters that keep a date range or a count on one line. */
export const plain = (element: Element | null) => element?.textContent?.replace(/\u2060/g, "").replace(/\u00a0/g, " ");

export const title = () => plain(screen.getByRole("heading", { level: 1 }));
export const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

/** The name fields on screen, in the order of the cycles. */
export const fields = () => screen.getAllByRole<HTMLTextAreaElement>("textbox");
export const names = () => fields().map(({ value }) => value);
export const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });

/** Types a name into the field at this position and presses Enter. */
export function writeName(index: number, text: string) {
  act(() => fields()[index].focus());
  fireEvent.change(fields()[index], { target: { value: text } });
  press("Enter");
}

/** Queries for the content below the head and the year strip. */
export const inCalendar = () => within(screen.getByRole("region", { name: plain(screen.getByRole("heading", { level: 1 }))! }));

/** The parts of the year strip. */
export const strip = () => within(screen.getByRole("group", { name: /^Cycles of/ })).getAllByRole("button");
/** The number of the cycle that is selected in the content. */
export const selected = () => document.querySelector<HTMLElement>("[data-selected]")?.dataset.cycle;

/** The rows of the month that stand for a week. */
export const monthWeeks = () => screen.getAllByRole("row").filter((row) => within(row).queryAllByRole("cell").length === 7);
/** The weeks that a list of the cycle or the agenda shows. */
export const weeks = () => [...document.querySelectorAll<HTMLElement>(".board-week, .agenda-week")];
