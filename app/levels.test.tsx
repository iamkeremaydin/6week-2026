import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { click, goalNames, goals, inCalendar, monthWeeks, openApp, plain, press, setUpApp, title, writeGoal } from "@/test/app";

// Thursday of week 3 in cycle 4 of 2027
setUpApp(new Date(2027, 5, 10, 12));

const openCycle = (number: number) => click(new RegExp(`Open the weeks of cycle ${number}$`));
const cycles = () => inCalendar().getAllByRole("listitem");
const weeks = () => cycles().map((week) => plain(week.querySelector(".sr-only"))?.split(".")[0]);
const status = () => plain(document.querySelector(".plan-status, .plan-foot p"));

describe("the year level", () => {
  it("shows the eight cycles of 2027 with their dates", async () => {
    await openApp();
    expect(title()).toBe("Your 2027 plan");
    expect(cycles().map((cycle) => plain(cycle.querySelector(".plate-dates")))).toEqual([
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
    expect(cycles().map((cycle) => plain(cycle.querySelector(".plate-dates")))).toEqual([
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

  it("shows the length of each cycle next to its dates", async () => {
    await openApp();
    const lengths = () => cycles().map((cycle) => plain(cycle.querySelector(".plate-length")));
    expect(lengths()).toEqual(["45 days", ...Array(6).fill("49 days"), "26 days"]);
    click("Türkçe");
    expect(lengths()).toEqual(["45 gün", ...Array(6).fill("49 gün"), "26 gün"]);
  });

  it("presents the short last cycle as the end of the year", async () => {
    await openApp();
    expect(within(cycles()[7]).getByText("Closes the year")).toBeInTheDocument();
    expect(within(cycles()[6]).queryByText(/Closes the year/)).not.toBeInTheDocument();
  });

  it("explains the bars once and leaves weeks, days and filters to the other levels", async () => {
    await openApp();
    expect(plain(document.querySelector(".plan-key"))).toBe("6 weeks of work, 1 week of rest");
    expect(screen.queryByRole("group", { name: "Show weeks" })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "View" })).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByText("What the shapes mean")).not.toBeInTheDocument();
  });

  it("marks finished cycles and the current one", async () => {
    await openApp();
    expect(cycles().map(({ dataset }) => dataset.state)).toEqual(["past", "past", "past", "current", ...Array(4).fill(undefined)]);
    expect(within(cycles()[3]).getByText("You are here")).toBeInTheDocument();
    expect(goals()).toHaveLength(8);
    for (const goal of goals()) expect(goal).toBeEnabled();
  });
});

describe("a cycle that is over", () => {
  it("asks for no goal in any view, but still takes one", async () => {
    const asks = () => goals().map((goal) => goal.getAttribute("placeholder"));
    const { unmount } = await openApp();
    expect(asks()).toEqual([...Array(3).fill("No goal"), ...Array(5).fill("Write a goal")]);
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
    [new Date(2027, 5, 10, 12), "en", "Today, June 10: Week 3 of cycle 4. The next rest week is July 5–11."],
    // In a rest week the next one is meant
    [new Date(2026, 7, 26, 12), "tr", "Bugün, 26 Ağustos: 5. döngünün dinlenme haftası. Sonraki dinlenme haftası 12–18 Ekim."],
    // A rest week of 2027 is never shown as part of 2026
    [new Date(2026, 11, 24, 12), "en", "Today, December 24: Week 3 of cycle 8. 2026 has no rest weeks left. Plan 2027"],
    [new Date(2027, 11, 24, 12), "en", "Today, December 24: Week 3 of cycle 8. 2027 has no rest weeks left."],
    [new Date(2025, 11, 30, 12), "en", "2026 starts in 2 days. The first rest week is February 9–15."],
    [new Date(2028, 2, 1, 12), "en", "2027 is over."],
  ])("fits the date %s (%s)", async (now, locale, text) => {
    vi.setSystemTime(now);
    localStorage.setItem("preferred-locale", locale);
    await openApp();
    expect(status()).toBe(text);
  });

  it("uses the goal of the cycle in a full sentence", async () => {
    localStorage.setItem("cycle-names-2027", '{"4":"Yarı maraton"}');
    localStorage.setItem("preferred-locale", "tr");
    await openApp();
    expect(status()).toMatch(/“Yarı maraton” döngüsünün 3\. haftası\./);
  });

  it("invites a newcomer, and leads with today for someone who comes back to a running plan", async () => {
    const lead = () => plain(document.querySelector(".plan-lead > p"));
    const { unmount } = await openApp();
    expect(lead()).toBe("One year, 8 cycles. Give each one a goal.");
    // Nothing moves while the first goal is being written
    writeGoal(3, "Half marathon");
    expect(lead()).toBe("One year, 8 cycles. Give each one a goal.");
    unmount();

    await openApp();
    expect(lead()).toBe("Today, June 10: Week 3 of “Half marathon”. The next rest week is July 5–11.");
    expect(document.querySelectorAll(".plan-status")).toHaveLength(1);
    // In the other year there is no today to lead with
    click("2026");
    expect(lead()).toBe("One year, 8 cycles. Give each one a goal.");
    click("2027");
    expect(lead()).toMatch(/^Today, June 10/);
  });

  it("opens the current cycle", async () => {
    await openApp();
    click("Week 3 of cycle 4.");
    expect(await screen.findByRole("heading", { name: "Cycle 4", level: 1 })).toHaveFocus();
  });

  it("leads from the end of 2026 to the plan of 2027", async () => {
    vi.setSystemTime(new Date(2026, 11, 24, 12));
    await openApp();
    click("Plan 2027");
    expect(title()).toBe("Your 2027 plan");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(status()).toBe("2027 starts in 8 days. The first rest week is February 8–14.");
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
    expect(days.map(plain)).toEqual(["29Dec", "30", "31", "1", "2", "3", "4"]);
    expect(days.map((day) => day.hasAttribute("data-in-week"))).toEqual([false, false, false, true, true, true, true]);
  });

  it("stops at December 2027, with the days after it in no cycle", async () => {
    await openApp("?view=month&month=12");
    await screen.findByRole("table");
    expect(screen.getByRole("button", { name: "Next month, January 2028" })).toBeDisabled();
    const days = within(monthWeeks().at(-1)!).getAllByRole("cell");
    expect(days.map(plain)).toEqual(["27", "28", "29", "30", "31", "1Jan", "2"]);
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
    await screen.findByLabelText("Show past weeks");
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
    expect(screen.getByText("May 24 – July 11, 2027")).toBeInTheDocument();
    expect(weeks()).toEqual([
      "May 24–30", "May 31 – June 6", "June 7–13", "June 14–20", "June 21–27", "June 28 – July 4", "July 5–11",
    ]);
    expect(cycles().map(({ dataset }) => dataset.type)).toEqual([...Array(6).fill("work"), "rest"]);
    expect(within(cycles()[6]).getByText("Rest week")).toBeInTheDocument();
    expect(within(cycles()[2]).getByText("This week, 3 days left")).toBeInTheDocument();
  });

  it("says how long it is and which months it covers, in both languages", async () => {
    await openApp("?cycle=2");
    const facts = () => plain(document.querySelector(".cycle-facts"));
    const months = () => within(screen.getByRole("list", { name: /^Months of|ayları$/ })).getAllByRole("listitem").map(plain);
    expect(facts()).toBe("February 15 – April 4, 2027 49 days: 42 days of work, 7 days of rest");
    expect(months()).toEqual(["February: 14 days", "March: 31 days, 3 of them rest", "April: 4 days of rest"]);
    click("Türkçe");
    expect(facts()).toBe("15 Şubat – 4 Nisan 2027 49 gün: 42 gün iş, 7 gün dinlenme");
    expect(months()).toEqual(["Şubat: 14 gün", "Mart: 31 gün, 3 günü dinlenme", "Nisan: 4 gün dinlenme"]);
  });

  it("shows the last cycle as the end of the year, without a rest week", async () => {
    await openApp("?cycle=8");
    expect(weeks()).toEqual(["December 6–12", "December 13–19", "December 20–26", "December 27–31"]);
    expect(screen.getByText("Closes the year")).toBeInTheDocument();
    expect(screen.queryByText("Rest week")).not.toBeInTheDocument();
  });

  it("leads to the neighbors, and stops at both ends of the year", async () => {
    await openApp("?cycle=7");
    expect(screen.getAllByRole("button", { name: /^(Previous|Next)/ }).map(plain)).toEqual(["Cycle 6", "Cycle 8"]);
    click("Next: Cycle 8");
    expect(title()).toBe("8Cycle 8");
    expect(screen.queryByRole("button", { name: /^Next/ })).not.toBeInTheDocument();
    for (let number = 7; number >= 1; number--) click(`Previous: Cycle ${number}`);
    expect(title()).toBe("1Cycle 1");
    expect(screen.queryByRole("button", { name: /^Previous/ })).not.toBeInTheDocument();
  });

  it("opens the month of a week, filtered to the cycle", async () => {
    await openApp("?cycle=4");
    fireEvent.click(within(cycles()[6]).getByRole("button"));
    await screen.findByRole("table");
    expect(title()).toBe("July 2027");
    expect(monthWeeks().map((row) => row.hasAttribute("data-dimmed"))).toEqual([false, false, true, true, true]);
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
    await screen.findByLabelText("Show past weeks");
    click("Back: Spring");
    await screen.findByRole("heading", { name: "Cycle 2", level: 1 });
    click("Back: Your 2026 plan");
    expect(await screen.findByRole("heading", { name: "Your 2026 plan" })).toBeInTheDocument();
    expect(window.location.search).toBe("?year=2026");
  });

  it("returns from the days to the link that opened them", async () => {
    await openApp();
    click("See the days");
    await screen.findByRole("table");
    click("Back: Your 2027 plan");
    await screen.findByRole("heading", { name: "Your 2027 plan" });
    await waitFor(() => expect(screen.getByRole("button", { name: "See the days" })).toHaveFocus());
  });
});
