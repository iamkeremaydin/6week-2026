import { act, configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { LazyMotion, domAnimation } from "motion/react";
import { afterEach, beforeEach, expect, vi } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import Home from "@/app/page";
import { localePreference } from "@/lib/preferences";

/** Sets the clock and storage for tests that render the whole page. Only the date is faked. */
export function setUpApp(now: Date) {
  // Month and agenda load lazily, which can take over the default second on a busy machine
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
    // Tests of the first visit clear this again
    localStorage.setItem("hasSeenIntro", "true");
    // Also forgets a choice that a test with blocked storage kept in memory
    localePreference.set("en");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });
}

/** Opens the page, at an address such as "?year=2027&cycle=3" if one is given. */
export async function openApp(search?: string) {
  if (search) window.history.replaceState(null, "", `/${search}`);
  const app = render(
    <LanguageProvider>
      <LazyMotion features={domAnimation} strict>
        <Home />
      </LazyMotion>
    </LanguageProvider>
  );
  await screen.findByRole("heading", { level: 1 });
  return app;
}

/** Text without the invisible characters that keep a date range or a count on one line. */
export const plain = (element: Element | null) => element?.textContent?.replace(/\u2060/g, "").replace(/\u00a0/g, " ");

export const title = () => plain(screen.getByRole("heading", { level: 1 }));
export const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

/** The goals on screen, in the order of the cycles. A goal is stored as the name of its cycle. */
export const goals = () => [...document.querySelectorAll<HTMLElement>(".goal > textarea, .goal > button")];
/** What they say: the name on the button, or the text in the field. */
export const goalNames = () => goals().map((goal) => (goal instanceof HTMLTextAreaElement ? goal.value : goal.textContent));
export const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });

/** Types a goal and presses Enter. A named goal is opened first. */
export function writeGoal(index: number, text: string) {
  if (goals()[index] instanceof HTMLButtonElement) fireEvent.click(goals()[index]);
  else act(() => goals()[index].focus());
  fireEvent.change(goals()[index], { target: { value: text } });
  press("Enter");
}

/** Waits for the agenda, which loads when it is first opened. */
export const agendaReady = () => waitFor(() => expect(document.querySelector(".agenda")).toBeInTheDocument());

/** Opens the panel that holds all filters, unless it is open. */
export function openFilters() {
  if (!screen.queryByRole("dialog")) click(/^(Filter|Filtre)/);
}

/** The rows of the month that stand for a week, without the names of days and goals. */
export const monthWeeks = () => screen.getAllByRole("row").filter((row) => within(row).queryAllByRole("cell").length === 7);

/** Queries for the displayed view only; the explanation below it uses the same words. */
export const inCalendar = () => within(document.querySelector<HTMLElement>("#calendar")!);
