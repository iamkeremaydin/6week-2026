import { configure, fireEvent, render, screen, within } from "@testing-library/react";
import { LazyMotion, domAnimation } from "motion/react";
import { afterEach, beforeEach, vi } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import Home from "@/app/page";
import { localePreference } from "@/lib/preferences";

/** Sets the clock and storage for tests that render the whole page. Only the date is faked. */
export function setUpApp(now: Date) {
  // Views load lazily, which can take over the default second on a busy machine
  configure({ asyncUtilTimeout: 10_000 });
  vi.setConfig({ testTimeout: 30_000 });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
    // Missing in jsdom
    Element.prototype.scrollIntoView = vi.fn();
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

export async function openApp() {
  const app = render(
    <LanguageProvider>
      <LazyMotion features={domAnimation} strict>
        <Home />
      </LazyMotion>
    </LanguageProvider>
  );
  await cycleButton(0);
  return app;
}

/** Text without the invisible characters that keep a date range on one line. */
export const plain = (element: Element | null) => element?.textContent?.replace(/\u2060/g, "");

export const status = () => screen.getByRole("status").textContent;
export const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
export const cycleButton = (index: number) =>
  screen.findAllByRole("button", { name: /(Rename|Adını değiştir)$/ }).then((all) => all[index]);
/** The name alone, without the dates and the hidden "Rename". */
export const cycleName = async (index: number) => (await cycleButton(index)).querySelector(".cycle-title")?.textContent;

export async function rename(index: number, name: string) {
  fireEvent.click(await cycleButton(index));
  const input = screen.getByRole("textbox", { name: /^Name for cycle/ });
  fireEvent.change(input, { target: { value: name } });
  fireEvent.keyDown(input, { key: "Enter" });
}

/** Queries for the displayed view only; the explanation below it uses the same words. */
export const inCalendar = () => within(document.querySelector<HTMLElement>("#calendar")!);
