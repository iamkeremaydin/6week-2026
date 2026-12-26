import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CalendarView } from "@/components/calendar/CalendarView";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { click, inCalendar, monthWeeks, openApp, plain, setUpApp, title, weeks } from "@/test/app";

// Thursday of week 3 in cycle 4 of 2027
setUpApp(new Date(2027, 5, 10, 12));

const facts = () => plain(document.querySelector(".head-facts"));
const dates = () => inCalendar().getAllByRole("button", { name: /^(Open cycle|\d\. döngüyü aç)/ }).map(plain);

describe("the year", () => {
  it("shows the eight cycles of 2027 with their dates, in both languages", async () => {
    await openApp();
    expect(dates()).toEqual([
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
    expect(dates()).toEqual([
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

  it("folds the weeks of each cycle into marks, with rest last and none at the end of the year", async () => {
    await openApp();
    const rows = inCalendar().getAllByRole("listitem");
    const marks = rows.map((row) => [...row.querySelectorAll<HTMLElement>(".rhythm i")].map(({ dataset }) => dataset.type));
    expect(marks).toEqual([...Array(7).fill([...Array(6).fill("work"), "rest"]), Array(4).fill("work")]);
    expect(within(rows[0]).getByRole("img")).toHaveAccessibleName("6 weeks of work, 1 week of rest.");
    expect(within(rows[7]).getByRole("img")).toHaveAccessibleName("4 weeks of work. Ends with the year.");
  });

  it("says the method once, and nothing but names, dates and the months of the scale in the rows", async () => {
    localStorage.setItem("cycle-names-2027", '{"1":"Kitap yazımı"}');
    localStorage.setItem("preferred-locale", "tr");
    await openApp();
    expect(facts()).toBe("Her döngüye, yapmak istediğin işin adını ver.");
    expect(plain(document.querySelector(".year-key"))).toBe("6 hafta çalış, 1 hafta dinlen, tekrarla.");
    const [first, second] = inCalendar().getAllByRole("listitem");
    // The hidden heading, the name in its field and in the copy that sizes the field, the dates, and the months
    expect(plain(first)).toBe("1. döngüKitap yazımıKitap yazımı1 Ocak – 14 ŞubatOcaŞub");
    expect(plain(second)).toBe("2. döngü2. döngü15 Şubat – 4 NisanMarNis");
  });

  it.each([2026, 2027])("shows the months of %i beside the rows, each where it begins", async (year) => {
    await openApp(`?year=${year}`);
    const rows = inCalendar().getAllByRole("listitem");
    const months = rows.flatMap((row, index) =>
      [...row.querySelectorAll<HTMLElement>(".year-scale span")].map((month) => ({ name: month.textContent, at: index + parseFloat(month.style.insetBlockStart) / 100 }))
    );
    expect(months.map(({ name }) => name)).toEqual(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);
    expect(months[0].at).toBe(0);
    months.slice(1).forEach(({ at }, index) => expect(at).toBeGreaterThan(months[index].at));
    // 1 May 2027 is day 27 of the 49 days that begin on 5 April
    if (year === 2027) expect(months[4].at).toBeCloseTo(2 + 26 / 49);
  });

  it.each([
    ["week of work", new Date(2027, 5, 10, 12), 4, "6 weeks of work, 1 week of rest. This week is week 3."],
    ["rest week", new Date(2027, 6, 7, 12), 4, "6 weeks of work, 1 week of rest. This week is the rest week."],
  ])("marks only the current %s", async (_, now, cycle, text) => {
    vi.setSystemTime(now);
    await openApp();
    expect(document.querySelectorAll(".rhythm [data-current]")).toHaveLength(1);
    expect(within(inCalendar().getAllByRole("listitem")[cycle - 1]).getByRole("img")).toHaveAccessibleName(text);
    click("2026");
    expect(document.querySelectorAll(".rhythm [data-current]")).toHaveLength(0);
  });
});

describe("the cycle", () => {
  const week = (index: number) => plain(weeks()[index].querySelector(".sr-only"));

  it("shows its weeks with rest last, and marks this week", async () => {
    await openApp("?cycle=4");
    expect(facts()).toBe("Cycle 4, May 24 – July 11");
    expect(weeks().map((_, index) => week(index))).toEqual([
      "Week 1, May 24–30. Show in month",
      "Week 2, May 31 – June 6. Show in month",
      "Week 3, June 7–13. Show in month",
      "Week 4, June 14–20. Show in month",
      "Week 5, June 21–27. Show in month",
      "Week 6, June 28 – July 4. Show in month",
      "Rest, July 5–11. Show in month",
    ]);
    expect(weeks().map(({ dataset }) => dataset.type)).toEqual([...Array(6).fill("work"), "rest"]);
    expect(weeks().map((item) => item.getAttribute("aria-current"))).toEqual([null, null, "date", null, null, null, null]);
    expect(plain(document.querySelector("[data-today]"))).toBe("10");
  });

  it("names each month over the week in which it begins", async () => {
    await openApp("?cycle=2");
    const months = [...document.querySelectorAll<HTMLElement>(".month-name")];
    expect(months.map((name) => [plain(name), name.style.getPropertyValue("--offset"), name.style.getPropertyValue("--room")])).toEqual([
      ["February", "0", "14"],
      ["March", "14", "28"],
      // In the rest week, with all of its column
      ["April", "42", "7"],
    ]);
  });

  it("ends with the year when it is the last", async () => {
    await openApp("?cycle=8");
    expect(weeks()).toHaveLength(4);
    expect(week(3)).toBe("Week 4, December 27–31. Show in month");
    expect(facts()).toBe("Cycle 8, December 6–31Ends with the year.");
  });

  it("follows other cycle lengths", async () => {
    const ignore = () => {};
    render(
      <LanguageProvider>
        <CalendarView today={new Date()} defaultYear={2026} place={{ cycle: 1 }} getLatestPlace={() => ({ cycle: 1 })} onOpen={ignore} onChange={ignore} workWeeks={4} restWeeks={2} />
      </LanguageProvider>
    );
    await screen.findByRole("heading", { name: "Cycle 1", level: 1 });
    expect(weeks().map(({ dataset }) => dataset.type)).toEqual(["work", "work", "work", "work", "rest", "rest"]);
  });
});

describe("the month", () => {
  const groups = () => screen.getAllByRole("rowgroup").slice(1);
  const shares = () => groups().map((group) => plain(group.querySelector(".month-share")));

  it("says how its days are shared between the cycles, in both languages", async () => {
    localStorage.setItem("cycle-names-2027", '{"1":"Kitap yazımı"}');
    await openApp("?view=month&month=2");
    expect(title()).toBe("February 2027");
    expect(facts()).toBe("21 days of work, 7 days of rest");
    expect(groups().map((group) => group.getAttribute("aria-label"))).toEqual(["Cycle 1: Kitap yazımı", "Cycle 2"]);
    expect(shares()).toEqual(["February: 7 days of work, 7 days of rest", "February: 14 days of work"]);
    click("Türkçe");
    expect(shares()).toEqual(["Şubat: 7 gün çalışma, 7 gün dinlenme", "Şubat: 14 gün çalışma"]);
    click("Sonraki ay: Mart 2027");
    expect(shares()).toEqual(["Mart: 28 gün çalışma, 3 gün dinlenme"]);
  });

  it("begins the calendar in January 2026, with the days before it empty", async () => {
    await openApp("?year=2026&view=month&month=2");
    click("Previous month: January 2026");
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(within(monthWeeks()[0]).getAllByRole("cell").map(plain)).toEqual(["", "", "", "1", "2", "3", "4"]);
  });

  it("ends the calendar in December 2027, with the days after it empty", async () => {
    await openApp("?view=month&month=12");
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
    expect(within(monthWeeks().at(-1)!).getAllByRole("cell").map(plain)).toEqual(["27", "28", "29", "30", "31", "", ""]);
  });

  it("marks today", async () => {
    await openApp("?view=month");
    expect(title()).toBe("June 2027");
    expect(plain(document.querySelector("#calendar [aria-current]"))).toBe("10");
  });
});

describe("the agenda", () => {
  it("shows the coming weeks of each cycle", async () => {
    await openApp("?view=agenda");
    expect(title()).toBe("2027 agenda");
    expect(inCalendar().getAllByRole("heading", { level: 2 }).map(plain)).toEqual(["Cycle 4", "Cycle 5", "Cycle 6", "Cycle 7", "Cycle 8"]);
    expect(plain(weeks()[0])).toMatch(/^Week 3 June 7–13 This week/);
  });

  it("opens the details of a week, with a way to its month", async () => {
    await openApp("?view=agenda");
    const texts = () => weeks().map((week) => plain(week.querySelector("p")));
    expect(texts()[0]).toBe("Ends in 3 days.");
    expect(texts()[1]).toBe("Starts in 4 days.");
    expect(texts()[4]).toBe("Starts in 25 days.");
    fireEvent.click(within(weeks()[4]).getByRole("button", { name: "Show in month", hidden: true }));
    expect(title()).toBe("July 2027");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });

  it("shows past weeks when asked for", async () => {
    await openApp("?view=agenda");
    fireEvent.click(screen.getByLabelText("Show past weeks"));
    expect(weeks()).toHaveLength(53);
    expect(weeks().filter(({ dataset }) => dataset.state === "past")).toHaveLength(23);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  });

  it("names the rest week only in the list, and says why the last cycle has none", async () => {
    await openApp("?view=agenda");
    expect([...document.querySelectorAll(".rest-line")].map(plain)).toEqual(["Ends with the year."]);
    expect(document.querySelector('[data-cycle="8"] .rest-line')).toBeInTheDocument();
  });

  it("shows the past weeks of a year that is over, and offers them when they are hidden", async () => {
    await openApp("?year=2026&view=agenda");
    expect(screen.getByLabelText("Show past weeks")).toBeChecked();
    expect(weeks()).toHaveLength(53);
    fireEvent.click(screen.getByLabelText("Show past weeks"));
    expect(screen.getByText("No weeks left. You can show the past ones.")).toBeInTheDocument();
  });

  it("leads from the end of 2026 to 2027, and from there no further", async () => {
    await openApp("?year=2026&view=agenda");
    click("Plan 2027");
    expect(title()).toBe("2027");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    click("Agenda");
    expect(screen.queryByRole("button", { name: /^Plan/ })).not.toBeInTheDocument();
  });

  it("offers no past weeks before the year begins", async () => {
    vi.setSystemTime(new Date(2026, 11, 26, 12));
    await openApp("?year=2027&view=agenda");
    expect(weeks()).toHaveLength(53);
    expect(screen.queryByLabelText("Show past weeks")).not.toBeInTheDocument();
  });
});

describe("the filter", () => {
  const filter = (name: string) => fireEvent.click(within(screen.getAllByRole("group", { name: "Weeks shown" })[0]).getByRole("button", { name }));

  it("keeps the place of the other weeks in the month, and lists only matches in the agenda", async () => {
    await openApp("?view=month&month=2");
    filter("Rest");
    expect(monthWeeks().map(({ dataset }) => dataset.dimmed !== undefined)).toEqual([true, false, true, true]);
    click("Agenda");
    expect(weeks().every(({ dataset }) => dataset.type === "rest")).toBe(true);
    filter("All");
    expect(weeks().some(({ dataset }) => dataset.type === "work")).toBe(true);
  });

  it("says when a month has no match, and leads to the next that has", async () => {
    await openApp("?view=month&month=1");
    filter("Rest");
    expect(screen.getByText("No weeks in January 2027 match the filter.")).toBeInTheDocument();
    click("Open February");
    expect(title()).toBe("February 2027");
    click("Previous month: January 2027");
    click("Clear filter");
    expect(screen.queryByText(/match the filter/)).not.toBeInTheDocument();
  });

  it("opens from one button on phones, which shows when it is on", async () => {
    await openApp("?view=agenda");
    click("Filter");
    fireEvent.click(within(screen.getByRole("dialog", { name: "Weeks shown" })).getByRole("button", { name: "Rest" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Filter: rest" });
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("data-active");
  });
});
