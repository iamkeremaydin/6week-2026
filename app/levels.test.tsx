import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { getDaysInYear } from "date-fns";
import { describe, expect, it, vi } from "vitest";
import { DIGITS } from "@/components/calendar/YearDigit";
import { SUPPORTED_YEARS } from "@/lib/calendar/years";
import { agendaReady, click, goalNames, goals, inCalendar, monthWeeks, openApp, openFilters, plain, press, setUpApp, title, writeGoal } from "@/test/app";

// Thursday of week 3 in cycle 4 of 2027
setUpApp(new Date(2027, 5, 10, 12));

const openCycle = (number: number) => click(new RegExp(`Open the weeks of cycle ${number}$`));
const cycles = () => inCalendar().getAllByRole("listitem");
const weeks = () => cycles().map((week) => plain([...week.querySelectorAll(".sr-only")].at(-1)!)?.split(".")[0]);
const status = () => plain(document.querySelector(".plan-status"));

describe("the year level", () => {
  it("shows the eight cycles of 2027 with their dates", async () => {
    await openApp();
    expect(title()).toBe("Your 2027 plan");
    expect(cycles().map((cycle) => plain(cycle.querySelector(".slice-dates")))).toEqual([
      "January 1 – February 14",
      "February 15 – April 4",
      "April 5 – May 23",
      "May 24 – July 11",
      "July 12 – August 29",
      "August 30 – October 17",
      "October 18 – December 5",
      "December 6–31",
    ]);
    click("Türkçe");
    expect(cycles().map((cycle) => plain(cycle.querySelector(".slice-dates")))).toEqual([
      "1 Ocak – 14 Şubat",
      "15 Şubat – 4 Nisan",
      "5 Nisan – 23 Mayıs",
      "24 Mayıs – 11 Temmuz",
      "12 Temmuz – 29 Ağustos",
      "30 Ağustos – 17 Ekim",
      "18 Ekim – 5 Aralık",
      "6–31 Aralık",
    ]);
  });

  it("leaves the length of a cycle to its own level", async () => {
    await openApp();
    expect(document.querySelector("#calendar")).not.toHaveTextContent(/\d+\sdays/);
  });

  it.each(SUPPORTED_YEARS)("draws the number of %i on the scale of its days", async (year) => {
    await openApp(`?year=${year}`);
    const read = (name: string) => cycles().map((cycle) => Number(cycle.style.getPropertyValue(name)));
    // Seven rest weeks run through the year. The last cycle ends with the year instead.
    expect(read("--rest")).toEqual([...Array(7).fill(7), 0]);
    expect(read("--span").reduce((sum, days) => sum + days)).toBe(getDaysInYear(new Date(year, 0)));
    // Two cycles make up each digit
    const strokes = cycles().map((cycle) => cycle.querySelector("path")?.getAttribute("d"));
    expect(strokes).toEqual([...String(year)].flatMap((digit) => [DIGITS[digit], DIGITS[digit]]));
    expect(strokes.every(Boolean)).toBe(true);
    // The second half of a digit begins where the first one and its rest week end
    expect(read("--offset")).toEqual(read("--span").map((_, index, spans) => (index % 2 ? spans[index - 1] : 0)));
  });

  it("shows the next rest week in its place", async () => {
    await openApp();
    expect(cycles().map((cycle) => plain(cycle.querySelector(".slice-rest"))).filter(Boolean)).toEqual(["Rest week, July 5–11"]);
    expect(cycles()[3]).toHaveTextContent("Rest week");
  });

  it("leaves weeks, days and filters to the other levels", async () => {
    await openApp();
    expect(screen.queryByRole("group", { name: "Show weeks" })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "View" })).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByText("What the shapes mean")).not.toBeInTheDocument();
  });

  it("marks finished cycles and the current one", async () => {
    await openApp();
    expect(cycles().map(({ dataset }) => dataset.state)).toEqual(["past", "past", "past", "current", ...Array(4).fill(undefined)]);
    expect(within(cycles()[3]).getByText("Today")).toBeInTheDocument();
    expect(goals()).toHaveLength(8);
    for (const goal of goals()) expect(goal).toBeEnabled();
  });

  it("marks the cycles that have a name", async () => {
    await openApp();
    writeGoal(4, "Garden");
    expect(cycles().map((cycle) => "named" in cycle.dataset).indexOf(true)).toBe(4);
    expect(document.querySelectorAll("[data-named]")).toHaveLength(1);
  });

  it("asks for one name at a time, starting at the current cycle", async () => {
    const asks = () => goals().map((goal) => goal.getAttribute("placeholder") ?? "");
    await openApp();
    expect(asks()).toEqual(["", "", "", "Write here", "", "", "", ""]);
    writeGoal(3, "Half marathon");
    expect(asks()).toEqual(["", "", "", "", "Write here", "", "", ""]);
  });
});

describe("a cycle that is over", () => {
  it("asks for no goal in any view, but still takes one", async () => {
    const asks = () => goals().map((goal) => goal.getAttribute("placeholder"));
    const { unmount } = await openApp();
    expect(asks().slice(0, 3)).toEqual(["", "", ""]);
    writeGoal(1, "Spring");
    expect(goalNames()[1]).toBe("Spring");
    unmount();

    // May ends in the running cycle
    const month = await openApp("?view=month&month=5");
    await screen.findByRole("table");
    expect(asks()).toEqual(["No goal", "Write a goal"]);
    month.unmount();

    await openApp("?cycle=3");
    expect(asks()).toEqual(["No goal"]);
  });
});

describe("the line about today", () => {
  it.each([
    [new Date(2027, 5, 10, 12), "en", "Today is June 10. You’re in week 3 of cycle 4. The next rest week is July 5–11."],
    // In a rest week the next one is meant
    [new Date(2026, 7, 26, 12), "tr", "Bugün 26 Ağustos. 5. döngünün dinlenme haftasındasın. Sonraki dinlenme haftası 12–18 Ekim."],
    // A rest week of 2027 is never shown as part of 2026
    [new Date(2026, 11, 24, 12), "en", "Today is December 24. You’re in week 3 of cycle 8. 2026 ends in 7 days. Plan 2027"],
    [new Date(2027, 11, 24, 12), "en", "Today is December 24. You’re in week 3 of cycle 8. 2027 ends in 7 days."],
    [new Date(2027, 11, 31, 12), "tr", "Bugün 31 Aralık. 8. döngünün 4. haftasındasın. Bugün 2027 yılının son günü."],
    [new Date(2025, 11, 30, 12), "en", "2026 starts in 2 days."],
    [new Date(2028, 2, 1, 12), "en", "2027 is over."],
  ])("fits the date %s (%s)", async (now, locale, text) => {
    vi.setSystemTime(now);
    localStorage.setItem("preferred-locale", locale);
    await openApp();
    expect(status()).toBe(text);
  });

  it("goes by the number of the cycle, because its name stands next to today", async () => {
    localStorage.setItem("cycle-names-2027", '{"4":"Yarı maraton"}');
    localStorage.setItem("preferred-locale", "tr");
    await openApp();
    expect(status()).toMatch(/ 4\. döngünün 3\. haftasındasın\./);
  });

  it("invites a newcomer, and leads with today for someone who comes back to a running plan", async () => {
    const lead = () => plain(document.querySelector(".plan-lead > p"));
    const { unmount } = await openApp();
    expect(lead()).toBe("Through 2027 you work for 6 weeks, then rest for 1. Write what each stretch of work is for.");
    // Nothing moves while the first goal is being written
    writeGoal(3, "Half marathon");
    expect(lead()).toBe("Through 2027 you work for 6 weeks, then rest for 1. Write what each stretch of work is for.");
    unmount();

    await openApp();
    expect(lead()).toBe("Today is June 10. You’re in week 3 of cycle 4. The next rest week is July 5–11.");
    expect(document.querySelectorAll(".plan-status")).toHaveLength(1);
    // In the other year there is no today to lead with
    click("2026");
    expect(lead()).toBe("2026 is over.");
    click("2027");
    expect(lead()).toMatch(/^Today is June 10/);
  });

  it("explains a year that has not begun, with the date of its first rest week", async () => {
    vi.setSystemTime(new Date(2026, 11, 24, 12));
    localStorage.setItem("cycle-names-2027", '{"1":"Garden"}');
    await openApp("?year=2027");
    const lead = () => plain(document.querySelector(".plan-lead > p"));
    expect(lead()).toBe("Through 2027 you work for 6 weeks, then rest for 1. The first rest week is February 8–14. Write what each stretch of work is for.");
    click("Türkçe");
    expect(lead()).toBe("2027 yılında 6 hafta çalışıp 1 hafta dinleneceksin. İlk dinlenme haftası 8–14 Şubat. Her 6 haftalık dönem için ne yapacağını yaz.");
  });

  it("opens the current cycle", async () => {
    await openApp();
    click("You’re in week 3 of cycle 4.");
    expect(await screen.findByRole("heading", { name: "Cycle 4", level: 1 })).toHaveFocus();
  });

  it("leads from the end of 2026 to the plan of 2027", async () => {
    vi.setSystemTime(new Date(2026, 11, 24, 12));
    await openApp();
    click("Plan 2027");
    expect(title()).toBe("Your 2027 plan");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(status()).toBe("2027 starts in 8 days.");
  });

  it("colors the page in a rest week only", async () => {
    const { unmount } = await openApp();
    expect(document.documentElement.dataset.week).toBe("work");
    unmount();
    vi.setSystemTime(new Date(2027, 6, 7, 12));
    await openApp();
    expect(document.documentElement.dataset.week).toBe("rest");
  });
});

describe("the limits of the calendar", () => {
  it.each([
    [2024, 2026],
    [2026, 2026],
    [2027, 2027],
    [2030, 2027],
  ])("opens %i on the plan of %i", async (now, shown) => {
    vi.setSystemTime(new Date(now, 5, 10, 12));
    await openApp();
    expect(title()).toBe(`Your ${shown} plan`);
  });

  it("offers no other years, not even through the address", async () => {
    await openApp("?year=2028");
    expect(title()).toBe("Your 2027 plan");
    const options = within(screen.getByRole("group", { name: "Year" })).getAllByRole("button");
    expect(options.map(plain)).toEqual(["2026", "2027"]);
  });

  it("stops at January 2026, with the days before it in no cycle", async () => {
    await openApp("?year=2026&view=month&month=2");
    await screen.findByRole("table");
    click("Previous month, January 2026");
    expect(title()).toBe("January 2026");
    expect(screen.getByRole("button", { name: "Previous month, December 2025" })).toBeDisabled();
    // The button that led here is gone
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();

    const firstWeek = monthWeeks()[0];
    const days = within(firstWeek).getAllByRole("cell");
    expect(days.map(plain)).toEqual(["", "", "", "1", "2", "3", "4"]);
    expect(days.map((day) => day.hasAttribute("data-in-week"))).toEqual([false, false, false, true, true, true, true]);
  });

  it("stops at December 2027, with the days after it in no cycle", async () => {
    await openApp("?view=month&month=12");
    await screen.findByRole("table");
    expect(screen.getByRole("button", { name: "Next month, January 2028" })).toBeDisabled();
    const days = within(monthWeeks().at(-1)!).getAllByRole("cell");
    expect(days.map(plain)).toEqual(["27", "28", "29", "30", "31", "", ""]);
    expect(days.map((day) => day.hasAttribute("data-in-week"))).toEqual([true, true, true, true, true, false, false]);
  });

  it("walks from December 2026 to January 2027", async () => {
    await openApp("?year=2026&view=month&month=12");
    await screen.findByRole("table");
    click("Next month, January 2027");
    expect(title()).toBe("January 2027");
    click("Previous month, December 2026");
    expect(title()).toBe("December 2026");
  });

  it("ends the agenda of 2026 with an offer to plan 2027, and that of 2027 with nothing", async () => {
    await openApp("?year=2026&view=agenda");
    await agendaReady();
    expect(document.querySelector("#calendar")).not.toHaveTextContent("2027 is");
    click("Plan 2027");
    expect(title()).toBe("Weeks of 2027");
    expect(inCalendar().queryByRole("button", { name: /^Plan/ })).not.toBeInTheDocument();
  });
});

describe("writing goals", () => {
  it("saves with Enter and moves on to the next cycle", async () => {
    await openApp();
    act(() => goals()[0].focus());
    for (const [index, text] of ["Site launch", "Half marathon"].entries()) {
      expect(goals()[index]).toHaveFocus();
      fireEvent.change(goals()[index], { target: { value: ` ${text} ` } });
      press("Enter");
    }
    expect(goals()[2]).toHaveFocus();
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"1":"Site launch","2":"Half marathon"}');
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("moves past cycles that have a goal", async () => {
    localStorage.setItem("cycle-names-2027", '{"5":"Garden","6":"Autumn"}');
    await openApp();
    writeGoal(3, "Half marathon");
    expect(goals()[6]).toHaveFocus();
  });

  it("stays on the goal after the last cycle", async () => {
    await openApp();
    writeGoal(7, "Rest well");
    expect(goals()[7]).toHaveFocus();
    expect(goals()[7]).toHaveRole("button");
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"8":"Rest well"}');
  });

  it("saves when the field is left", async () => {
    await openApp();
    act(() => goals()[1].focus());
    fireEvent.change(goals()[1], { target: { value: "Spring" } });
    act(() => goals()[1].blur());
    expect(localStorage.getItem("cycle-names-2027")).toBe('{"2":"Spring"}');
  });

  it("does not take the Enter key of an input method for the end", async () => {
    await openApp();
    act(() => goals()[0].focus());
    fireEvent.change(goals()[0], { target: { value: "目" } });
    fireEvent.keyDown(goals()[0], { key: "Enter", isComposing: true });
    expect(goals()[0]).toHaveFocus();
    expect(localStorage.getItem("cycle-names-2027")).toBeNull();
  });

  it("shows the same goal in the cycle and the year", async () => {
    await openApp();
    openCycle(6);
    expect(goals()).toHaveLength(1);
    writeGoal(0, "Five new clients");
    click("Back: Your 2027 plan");
    await screen.findByRole("heading", { name: "Your 2027 plan" });
    expect(goalNames()[5]).toBe("Five new clients");
  });
});

describe("the cycle level", () => {
  it("shows the weeks with their dates, and rest last", async () => {
    await openApp();
    openCycle(4);
    expect(screen.getByRole("heading", { level: 1, name: "Cycle 4" })).toHaveFocus();
    expect(screen.getByText("May 24 – July 11, 49 days")).toBeInTheDocument();
    expect(weeks()).toEqual([
      "May 24–30", "May 31 – June 6", "June 7–13", "June 14–20", "June 21–27", "June 28 – July 4", "July 5–11",
    ]);
    expect(cycles().map(({ dataset }) => dataset.type)).toEqual([...Array(6).fill("work"), "rest"]);
    expect(within(cycles()[6]).getByText("Rest week")).toBeInTheDocument();
    expect(within(cycles()[2]).getByText("Week 3: this week, 3 days left")).toBeInTheDocument();
  });

  it("says how long it is, in both languages", async () => {
    await openApp("?cycle=2");
    const facts = () => plain(document.querySelector(".cycle-facts"));
    expect(facts()).toBe("February 15 – April 4, 49 days");
    click("Türkçe");
    expect(facts()).toBe("15 Şubat – 4 Nisan, 49 gün");
  });

  it("shows the last cycle as the end of the year, without a rest week", async () => {
    await openApp("?cycle=8");
    expect(weeks()).toEqual(["December 6–12", "December 13–19", "December 20–26", "December 27–31"]);
    expect(screen.getByText("Closes the year")).toBeInTheDocument();
    expect(screen.queryByText("Rest week")).not.toBeInTheDocument();
  });

  it("leads to the neighbors, and stops at both ends of the year", async () => {
    await openApp("?cycle=7");
    expect(screen.getAllByRole("button", { name: /^(Previous|Next)/ }).map((step) => step.getAttribute("aria-label"))).toEqual(["Previous: Cycle 6", "Next: Cycle 8"]);
    click("Next: Cycle 8");
    expect(title()).toBe("Cycle 8");
    expect(screen.queryByRole("button", { name: /^Next/ })).not.toBeInTheDocument();
    for (let number = 7; number >= 1; number--) click(`Previous: Cycle ${number}`);
    expect(title()).toBe("Cycle 1");
    expect(screen.queryByRole("button", { name: /^Previous/ })).not.toBeInTheDocument();
  });

  it("opens the month of a week, filtered to the cycle", async () => {
    await openApp("?cycle=4");
    fireEvent.click(within(cycles()[6]).getByRole("button"));
    await screen.findByRole("table");
    expect(title()).toBe("July 2027");
    expect(monthWeeks().map((row) => row.hasAttribute("data-dimmed"))).toEqual([false, false, true, true, true]);
    openFilters();
    expect(screen.getByLabelText("Cycle")).toHaveValue("4");
  });
});

describe("the way back", () => {
  it("returns to the same place in the year with the button on the page", async () => {
    await openApp();
    vi.spyOn(window, "scrollY", "get").mockReturnValue(581);
    openCycle(6);
    expect(window.location.search).toBe("?cycle=6");
    click("Previous: Cycle 5");
    click("Back: Your 2027 plan");
    await screen.findByRole("heading", { name: "Your 2027 plan" });
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 581, behavior: "instant" });
    expect(screen.getByRole("button", { name: /Open the weeks of cycle 5$/ })).toHaveFocus();
    expect(window.location.search).toBe("");
  });

  it("goes up one level at a time with the back button of the browser", async () => {
    await openApp();
    openCycle(3);
    fireEvent.click(within(cycles()[0]).getByRole("button"));
    await screen.findByRole("table");
    // Other months and the agenda stay on this level
    click("Next month, May 2027");
    click("Agenda");
    expect(window.location.search).toBe("?cycle=3&view=agenda");

    act(() => window.history.back());
    expect(await screen.findByRole("heading", { name: "Cycle 3", level: 1 })).toHaveFocus();
    act(() => window.history.back());
    await screen.findByRole("heading", { name: "Your 2027 plan" });
    expect(screen.getByRole("button", { name: /Open the weeks of cycle 3$/ })).toHaveFocus();
    act(() => window.history.forward());
    await screen.findByRole("heading", { name: "Cycle 3", level: 1 });
  });

  it("leads up from an address that was opened directly", async () => {
    await openApp("?year=2026&cycle=2&view=month&month=3");
    await screen.findByRole("table");
    click("Back: Cycle 2");
    expect(await screen.findByRole("heading", { name: "Cycle 2", level: 1 })).toBeInTheDocument();
    // With a goal, the way back goes by its name
    writeGoal(0, "Spring");
    click("Open in agenda");
    await agendaReady();
    click("Back: Spring");
    await screen.findByRole("heading", { name: "Cycle 2", level: 1 });
    click("Back: Your 2026 plan");
    expect(await screen.findByRole("heading", { name: "Your 2026 plan" })).toBeInTheDocument();
    expect(window.location.search).toBe("?year=2026");
  });

  it("returns from the days to the link that opened them", async () => {
    await openApp();
    click("See it month by month");
    await screen.findByRole("table");
    click("Back: Your 2027 plan");
    await screen.findByRole("heading", { name: "Your 2027 plan" });
    await waitFor(() => expect(screen.getByRole("button", { name: "See it month by month" })).toHaveFocus());
  });
});
