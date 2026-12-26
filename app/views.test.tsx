import { fireEvent, render, screen, within } from "@testing-library/react";
import { LazyMotion, domAnimation } from "motion/react";
import { describe, expect, it, vi } from "vitest";
import { CalendarView } from "@/components/calendar/CalendarView";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { agendaReady, click, goalNames, goals, inCalendar, monthWeeks, openApp, openFilters, plain, press, setUpApp, title, writeGoal } from "@/test/app";

// Thursday of week 3 in cycle 8, the cycle that the end of 2026 cuts short
setUpApp(new Date(2026, 11, 24, 12));

describe("the first message", () => {
  it("explains the rhythm of the displayed year, in both languages", async () => {
    await openApp();
    expect(title()).toBe("Your 2026 plan");
    expect(screen.getByText("Through 2026 you work for 6 weeks, then rest for 1. Write what each stretch of work is for.")).toBeInTheDocument();
    click("Türkçe");
    expect(title()).toBe("2026 planın");
    expect(screen.getByText("2026 yılında 6 hafta çalışıp 1 hafta dinleniyorsun. Her 6 haftalık dönem için ne yapacağını yaz.")).toBeInTheDocument();
  });

  it("follows other cycle lengths", async () => {
    const ignore = () => {};
    render(
      <LanguageProvider>
        <LazyMotion features={domAnimation} strict>
          <CalendarView
            today={new Date()}
            defaultYear={2026}
            place={{ cycle: 1 }}
            onOpen={ignore}
            onChange={ignore}
            onGoUp={ignore}
            workWeeks={4}
            restWeeks={2}
          />
        </LazyMotion>
      </LanguageProvider>
    );
    await screen.findByRole("heading", { name: "Cycle 1", level: 1 });
    const types = inCalendar().getAllByRole("listitem").map(({ dataset }) => dataset.type);
    expect(types).toEqual(["work", "work", "work", "work", "rest", "rest"]);
  });
});

describe("the explanation", () => {
  it("stays below the days, closed until someone asks for it", async () => {
    await openApp("?view=month");
    const details = (await screen.findByRole("heading", { name: "How it works", level: 2 })).closest("details")!;
    expect(details).not.toHaveAttribute("open");
    fireEvent.click(details.querySelector("summary")!);
    expect(details).toHaveAttribute("open");
    // Another month does not close it
    click("Previous month, November 2026");
    expect(details).toHaveAttribute("open");
    expect(within(details).getByRole("heading", { name: "What the shapes mean" })).toBeInTheDocument();
  });
});

describe("filters", () => {
  it("apply to month and agenda", async () => {
    await openApp("?view=month");
    openFilters();
    click("Rest");
    expect(await screen.findByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    await screen.findByRole("table");
    expect(monthWeeks().map((row) => row.hasAttribute("data-dimmed"))).toEqual([false, true, true, true, true]);
    click("Next month, January 2027");
    expect(await screen.findByText("No weeks in January 2027 match the filter.")).toBeInTheDocument();
    click("Open February");
    expect(await screen.findByRole("heading", { name: "February 2027" })).toBeInTheDocument();
    click("2026");

    click("Agenda");
    // All rest weeks of 2026 have passed, so they are shown without being asked for
    await agendaReady();
    expect(screen.getByLabelText("Show past weeks")).toBeChecked();
    expect(inCalendar().getAllByRole("listitem")).toHaveLength(7);
    fireEvent.click(screen.getByLabelText("Show past weeks"));
    expect(screen.getByText("All weeks that match the filter have passed.")).toBeInTheDocument();
    fireEvent.click(inCalendar().getAllByRole("button", { name: "Show past weeks" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Clear filter" })[0]);
    expect(inCalendar().getAllByRole("listitem")).toHaveLength(53);
  });

  it("show a single cycle, until the year changes", async () => {
    await openApp("?view=agenda");
    await agendaReady();
    openFilters();
    fireEvent.change(screen.getByLabelText("Cycle"), { target: { value: "2" } });
    expect(inCalendar().getAllByRole("heading", { level: 2 }).map(plain)).toEqual(["Cycle 2"]);
    click("2027");
    expect(screen.getByLabelText("Cycle")).toHaveValue("");
    expect(inCalendar().getAllByRole("heading", { level: 2 })).toHaveLength(8);
  });

  it("offer the cycles by goal and start fresh from the year", async () => {
    localStorage.setItem("cycle-names-2026", '{"2":"Spring"}');
    await openApp("?cycle=2");
    click("Open in agenda");
    await agendaReady();
    expect(goalNames()).toEqual(["Spring"]);
    openFilters();
    fireEvent.change(screen.getByLabelText("Cycle"), { target: { value: "" } });
    expect(screen.getByRole("option", { name: "Cycle 2: Spring" })).toBeInTheDocument();
  });
});

describe("the month", () => {
  const shares = () => [...document.querySelectorAll(".month-goal")].map((band) => `${plain(band.querySelector(".goal"))}: ${plain(band.querySelector("strong"))}`);
  const bands = () => screen.getAllByRole("rowgroup").slice(1);

  it("says how its days are shared between the goals, in both languages", async () => {
    localStorage.setItem("cycle-names-2027", '{"1":"Kitap yazımı","2":"Yeni site"}');
    await openApp("?year=2027&view=month&month=2");
    await screen.findByRole("table");
    expect(shares()).toEqual(["Kitap yazımı: 7 days of work, 7 days of rest in February", "Yeni site: 14 days of work in February"]);
    click("Türkçe");
    expect(shares()).toEqual(["Kitap yazımı: Şubat ayında 7 gün iş, 7 gün dinlenme", "Yeni site: Şubat ayında 14 gün iş"]);
    // One goal can fill a month
    click(/^Sonraki ay/);
    expect(shares()).toEqual(["Yeni site: Mart ayında 28 gün iş, 3 gün dinlenme"]);
    click(/^Sonraki ay/);
    expect(shares()).toEqual(["Yeni site: Nisan ayında 4 gün dinlenme", ": Nisan ayında 26 gün iş"]);
  });

  it("keeps the days of every goal while a filter is on", async () => {
    await openApp("?year=2027&view=month&month=2");
    await screen.findByRole("table");
    openFilters();
    click("Rest");
    expect(shares()).toEqual([": 7 days of work, 7 days of rest in February", ": 14 days of work in February"]);
  });

  it("shows each goal as one band across its weeks", async () => {
    localStorage.setItem("cycle-names-2027", '{"1":"Kitap yazımı"}');
    await openApp("?year=2027&view=month&month=2");
    await screen.findByRole("table");
    expect(bands().map((band) => band.getAttribute("aria-label"))).toEqual(["Cycle 1: Kitap yazımı", "Cycle 2"]);
    expect(bands().map((band) => plain(band.querySelector("p")))).toEqual([
      // Its rest week stands in this month
      "7 days of work, 7 days of rest in February. January 1 – February 14",
      // A goal without a name goes by its number
      "14 days of work in February. Cycle 2, February 15 – April 4. Rest week: March 29 – April 4",
    ]);
    const types = bands().map((band) => monthWeeks().filter((week) => band.contains(week)).map(({ dataset }) => dataset.type));
    expect(types).toEqual([["work", "rest"], ["work", "work"]]);
    // The first goal began in January, the second goes on in March
    expect(bands().map(({ dataset }) => [Boolean(dataset.starts), Boolean(dataset.ends)])).toEqual([[false, true], [true, false]]);
  });

  it("lets a goal be written, and shows it everywhere at once", async () => {
    await openApp("?year=2027&view=month&month=2");
    await screen.findByRole("table");
    writeGoal(1, "New site");
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"2":"New site"}');
    expect(shares()[1]).toBe("New site: 14 days of work in February");
    click("Back: Your 2027 plan");
    await screen.findByRole("heading", { name: "Your 2027 plan" });
    expect(goalNames()[1]).toBe("New site");
  });
});

describe("the agenda", () => {
  it("opens the details of a week, with a way to its month", async () => {
    await openApp("?view=agenda");
    const row = await screen.findByRole("button", { name: /Week 3, this week$/ });
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    const details = within(document.getElementById(row.getAttribute("aria-controls")!)!);
    expect(details.getByText("Monday, December 21, 2026")).toBeInTheDocument();
    expect(details.getByText("Week 3 of cycle 8")).toBeInTheDocument();
    expect(details.getByText("This week, 3 days left")).toBeInTheDocument();
    fireEvent.click(details.getByRole("button", { name: "Open December" }));
    expect(await screen.findByRole("heading", { name: "December 2026" })).toHaveFocus();
  });

  it("names only rest and this week, and leaves the number of a week to its details", async () => {
    await openApp("?view=agenda");
    await agendaReady();
    const seen = (row: HTMLElement) => [...row.querySelectorAll("button > span:not(.sr-only)")].map(plain);
    const rows = inCalendar().getAllByRole("listitem");
    expect(seen(rows[0])).toEqual(["December 21–27", "Week 3, this week"]);
    expect(seen(rows[1])).toEqual(["December 28–31"]);
    click("2027");
    expect(seen(inCalendar().getAllByRole("listitem")[6])).toEqual(["Rest week", "February 8–14"]);
  });

  it("groups the weeks under their goal, with its dates", async () => {
    localStorage.setItem("cycle-names-2027", '{"1":"Kitap yazımı"}');
    await openApp("?year=2027&view=agenda");
    const goal = within(await screen.findByRole("region", { name: "Cycle 1: Kitap yazımı" }));
    const facts = () => [...document.querySelectorAll(".agenda-goal")].map((element) => [...element.querySelectorAll("p")].map(plain));
    expect(goal.getAllByRole("listitem")).toHaveLength(7);
    expect(facts()[0]).toEqual(["Cycle 1, January 1 – February 14"]);
    expect(facts()[7]).toEqual(["Cycle 8, December 6–31"]);
    // They describe the whole goal, also when the filter hides some of its weeks
    openFilters();
    click("Rest");
    expect(goal.getAllByRole("listitem")).toHaveLength(1);
    expect(facts()[0]).toEqual(["Cycle 1, January 1 – February 14"]);
    writeGoal(1, "New site");
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"1":"Kitap yazımı","2":"New site"}');
    expect(screen.getByRole("region", { name: "Cycle 2: New site" })).toBeInTheDocument();
  });

  it("can cross out past weeks or not", async () => {
    await openApp("?view=agenda");
    await agendaReady();
    openFilters();
    fireEvent.click(screen.getByLabelText("Show past weeks"));
    const struck = () => document.querySelectorAll(".agenda-week[data-struck]");
    expect(struck()).toHaveLength(51);
    fireEvent.click(screen.getByLabelText("Cross out past weeks"));
    expect(struck()).toHaveLength(0);
  });
});

describe("cycle names", () => {
  it("are kept when editing is canceled or left empty", async () => {
    localStorage.setItem("cycle-names-2026", '{"1":"Kickoff"}');
    await openApp();
    for (const [value, key] of [["Changed", "Escape"], ["  ", "Enter"]]) {
      click("Edit the goal of cycle 1: Kickoff");
      const field = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Name for cycle 1" });
      expect(field).toHaveFocus();
      expect(field).toHaveValue("Kickoff");
      // Selected, so that typing replaces it
      expect([field.selectionStart, field.selectionEnd]).toEqual([0, 7]);
      fireEvent.change(field, { target: { value } });
      press(key);
      expect(screen.getByRole("button", { name: "Edit the goal of cycle 1: Kickoff" })).toHaveFocus();
    }
    expect(localStorage.getItem("cycle-names-2026")).toBe('{"1":"Kickoff"}');
  });

  it.each(["", "?cycle=8", "?view=month", "?view=agenda"])("say that they can be edited, in both languages: %s", async (query) => {
    localStorage.setItem("cycle-names-2026", '{"8":"Kickoff"}');
    await openApp(query);
    expect(await screen.findByRole("button", { name: "Edit the goal of cycle 8: Kickoff" })).toHaveTextContent("Kickoff");
    click("Türkçe");
    expect(screen.getByRole("button", { name: "8. döngünün hedefini düzenle: Kickoff" })).toHaveTextContent("Kickoff");
  });

  it("return to their button when they are changed, or left", async () => {
    localStorage.setItem("cycle-names-2026", '{"1":"Kickoff"}');
    await openApp();
    writeGoal(0, "Launch");
    expect(screen.getByRole("button", { name: "Edit the goal of cycle 1: Launch" })).toHaveFocus();
    click("Edit the goal of cycle 1: Launch");
    fireEvent.change(goals()[0], { target: { value: "Restart" } });
    fireEvent.blur(goals()[0]);
    expect(goalNames()[0]).toBe("Restart");
    expect(localStorage.getItem("cycle-names-2026")).toBe('{"1":"Restart"}');
  });

  it("come with a notice when the stored value cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("cycle-names-2026", "{broken");
    await openApp();
    expect(screen.getByText(/^The saved cycle names for 2026 can’t be read\./)).toBeInTheDocument();
    click("2027");
    expect(screen.queryByText(/can’t be read/)).not.toBeInTheDocument();
    writeGoal(0, "Fresh start");
    expect(goalNames()[0]).toBe("Fresh start");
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
    click("Ay ay gör");
    expect(await screen.findByRole("button", { name: "Önceki ay, Kasım 2026" })).toBeInTheDocument();
  });
});
