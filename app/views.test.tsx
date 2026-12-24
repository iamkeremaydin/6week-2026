import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { LazyMotion, domAnimation } from "motion/react";
import { describe, expect, it, vi } from "vitest";
import { CalendarView } from "@/components/calendar/CalendarView";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { click, cycleButton, inCalendar, openApp, plain, rename, setUpApp } from "@/test/app";

// Thursday of week 3 in cycle 8, the cycle that the end of 2026 cuts short
setUpApp(new Date(2026, 11, 24, 12));

const heading = () => screen.getByRole("heading", { level: 1 });
const week = (name: RegExp) => screen.getByRole("button", { name });
const weeks = () => [...document.querySelectorAll<HTMLButtonElement>("button.week")];

describe("the sentence about today", () => {
  it("counts to the next rest week, even in the following year", async () => {
    await openApp();
    expect(heading()).toHaveTextContent("This is a work week. Rest starts in 46 days.");
    expect(plain(screen.getByText(/^Week 3 of cycle 8/))).toBe("Week 3 of cycle 8, December 21–27.");
    expect(plain(screen.getByText("Next rest").parentElement)).toBe("Next rest February 8–14, 2027");
    expect(document.documentElement.dataset.week).toBe("work");
  });

  it("counts to the next work week during rest", async () => {
    vi.setSystemTime(new Date(2026, 7, 26, 12));
    localStorage.setItem("preferred-locale", "tr");
    await openApp();
    expect(heading()).toHaveTextContent("Dinlenme haftasındasınız. Çalışmaya 5 gün var.");
    expect(plain(screen.getByText(/^5\. döngünün/))).toBe("5. döngünün dinlenme haftası, 24–30 Ağustos.");
    expect(document.documentElement.dataset.week).toBe("rest");
  });

  it("uses the name of the cycle in a full sentence", async () => {
    localStorage.setItem("cycle-names-2026", '{"8":"Yıl sonu"}');
    localStorage.setItem("preferred-locale", "tr");
    await openApp();
    expect(plain(heading().nextElementSibling)).toBe("“Yıl sonu” döngüsünün 3. haftası, 21–27 Aralık.");
  });
});

describe("filters", () => {
  it("apply to all three views", async () => {
    await openApp();
    click("Rest");
    expect(weeks().filter(({ disabled }) => !disabled)).toHaveLength(7);

    click("Month");
    expect(await screen.findByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((row) => row.hasAttribute("data-dimmed"))).toEqual([false, true, true, true, true]);
    click("Next month, January 2027");
    expect(await screen.findByText("No weeks in January 2027 match the filter.")).toBeInTheDocument();
    click("Open February");
    expect(await screen.findByRole("heading", { name: "February 2027" })).toBeInTheDocument();
    click("Previous year");

    click("Agenda");
    expect(await screen.findByText("All weeks that match the filter have passed.")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Show past weeks"));
    expect(inCalendar().getAllByRole("listitem")).toHaveLength(7);
    fireEvent.click(screen.getAllByRole("button", { name: "Clear filter" })[0]);
    expect(inCalendar().getAllByRole("listitem")).toHaveLength(53);
  });

  it("show a single cycle", async () => {
    await openApp();
    fireEvent.change(screen.getByLabelText("Cycle"), { target: { value: "2" } });
    expect(weeks().filter(({ disabled }) => !disabled)).toHaveLength(7);
    click("Agenda");
    fireEvent.click(await screen.findByLabelText("Show past weeks"));
    expect(inCalendar().getAllByRole("heading", { level: 3 }).map(plain)).toEqual(["Cycle 2"]);
  });
});

describe("the year view", () => {
  // jsdom hides popovers and cannot open them
  const getDialog = () => document.querySelector<HTMLElement>("[role=dialog]");

  it("shows the details of a week and gives the focus back", async () => {
    await openApp();
    const current = week(/This is the current week/);
    fireEvent.click(current);
    const details = getDialog()!;
    expect(details).toHaveAttribute("aria-label", "Week 3 of cycle 8");
    expect(within(details).getByText("This week, 3 days left")).toBeInTheDocument();

    fireEvent.keyDown(details, { key: "Escape" });
    expect(getDialog()).not.toBeInTheDocument();
    expect(current).toHaveFocus();

    fireEvent.click(current);
    fireEvent.pointerDown(document.body);
    expect(getDialog()).not.toBeInTheDocument();
  });

  it("moves between weeks with the arrow keys", async () => {
    await openApp();
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    const focused = () => {
      const { cycle, weekNumber } = (document.activeElement as HTMLElement).dataset;
      return `${cycle}/${weekNumber}`;
    };
    act(() => week(/This is the current week/).focus());
    press("ArrowUp");
    expect(focused()).toBe("7/3");
    press("End");
    expect(focused()).toBe("7/7");
    press("ArrowRight");
    expect(focused()).toBe("8/1");
    press("ArrowLeft");
    press("Home");
    expect(focused()).toBe("7/1");
    // One stop per cycle for the Tab key
    expect(weeks().filter(({ tabIndex }) => tabIndex === 0)).toHaveLength(8);
  });

  it("folds past cycles until asked for", async () => {
    await openApp();
    const folded = () => document.querySelectorAll("[data-folded]").length;
    expect(folded()).toBe(7);
    click("Show 7 past cycles");
    expect(folded()).toBe(0);
    click("Hide past cycles");
    expect(folded()).toBe(7);
  });

  it("follows other cycle lengths", async () => {
    render(
      <LanguageProvider>
        <LazyMotion features={domAnimation} strict>
          <CalendarView year={2026} workWeeks={4} restWeeks={2} />
        </LazyMotion>
      </LanguageProvider>
    );
    const [first] = await screen.findAllByRole("group", { name: "Cycle 1" });
    const types = [...first.querySelectorAll<HTMLElement>(".week")].map(({ dataset }) => dataset.type);
    expect(types).toEqual(["work", "work", "work", "work", "rest", "rest"]);
    expect(document.querySelectorAll(".week-heads > *")).toHaveLength(5);
    // Without onYearChange there is nothing to go to
    expect(screen.queryByRole("button", { name: "Next year" })).not.toBeInTheDocument();
  });

  it("opens a month and moves the focus to its heading", async () => {
    await openApp();
    click("Mar, Open March");
    expect(await screen.findByRole("heading", { name: "March 2026" })).toHaveFocus();
  });
});

describe("cycle names", () => {
  it("are kept when editing is canceled or left empty", async () => {
    localStorage.setItem("cycle-names-2026", '{"1":"Kickoff"}');
    await openApp();
    for (const [value, key] of [["Changed", "Escape"], ["  ", "Enter"]]) {
      fireEvent.click(await cycleButton(0));
      const input = screen.getByRole("textbox", { name: "Name for cycle 1" });
      expect(input).toHaveValue("Kickoff");
      fireEvent.change(input, { target: { value } });
      fireEvent.keyDown(input, { key });
      expect(await cycleButton(0)).toHaveFocus();
    }
    expect(localStorage.getItem("cycle-names-2026")).toBe('{"1":"Kickoff"}');
  });

  it("come with a notice when the stored value cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("cycle-names-2026", "{broken");
    await openApp();
    expect(screen.getByText(/^The saved cycle names for 2026 can’t be read\./)).toBeInTheDocument();
    click("Next year");
    expect(screen.queryByText(/can’t be read/)).not.toBeInTheDocument();
    await rename(0, "Fresh start");
    expect(localStorage.getItem("cycle-names-2026")).toBe("{broken");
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

  it("switch the language of the page and its controls", async () => {
    await openApp();
    click("Türkçe");
    expect(document.documentElement.lang).toBe("tr");
    expect(document.title).toBe("6+1 Haftalık Döngü Takvimi");
    expect(localStorage.getItem("preferred-locale")).toBe("tr");
    expect(screen.getByRole("button", { name: "Açık temayı kullan" })).toBeInTheDocument();
    click("Ay");
    expect(await screen.findByRole("button", { name: "Önceki ay, Kasım 2026" })).toBeInTheDocument();
  });
});
