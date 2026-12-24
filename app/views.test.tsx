import { fireEvent, render, screen, within } from "@testing-library/react";
import { LazyMotion, domAnimation } from "motion/react";
import { describe, expect, it, vi } from "vitest";
import { CalendarView } from "@/components/calendar/CalendarView";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { click, goals, inCalendar, openApp, plain, press, setUpApp, title, writeGoal } from "@/test/app";

// Thursday of week 3 in cycle 8, the cycle that the end of 2026 cuts short
setUpApp(new Date(2026, 11, 24, 12));

describe("the first message", () => {
  it("divides the displayed year into cycles, in both languages", async () => {
    await openApp();
    expect(title()).toBe("Your 2026 plan");
    expect(screen.getByText("One year, 8 cycles. Give each one a goal.")).toBeInTheDocument();
    click("Türkçe");
    expect(title()).toBe("2026 planın");
    expect(screen.getByText("Bir yıl, 8 döngü. Her birine bir hedef ver.")).toBeInTheDocument();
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

describe("filters", () => {
  it("apply to month and agenda", async () => {
    await openApp("?view=month");
    click("Rest");
    expect(await screen.findByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    await screen.findByRole("table");
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((row) => row.hasAttribute("data-dimmed"))).toEqual([false, true, true, true, true]);
    click("Next month, January 2027");
    expect(await screen.findByText("No weeks in January 2027 match the filter.")).toBeInTheDocument();
    click("Open February");
    expect(await screen.findByRole("heading", { name: "February 2027" })).toBeInTheDocument();
    click("2026");

    click("Agenda");
    // All rest weeks of 2026 have passed, so they are shown without being asked for
    expect(await screen.findByLabelText("Show past weeks")).toBeChecked();
    expect(inCalendar().getAllByRole("listitem")).toHaveLength(7);
    fireEvent.click(screen.getByLabelText("Show past weeks"));
    expect(screen.getByText("All weeks that match the filter have passed.")).toBeInTheDocument();
    fireEvent.click(inCalendar().getAllByRole("button", { name: "Show past weeks" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Clear filter" })[0]);
    expect(inCalendar().getAllByRole("listitem")).toHaveLength(53);
  });

  it("show a single cycle, until the year changes", async () => {
    await openApp("?view=agenda");
    await screen.findByLabelText("Show past weeks");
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
    await screen.findByLabelText("Show past weeks");
    expect(inCalendar().getAllByRole("heading", { level: 2 }).map(plain)).toEqual(["Spring"]);
    fireEvent.change(screen.getByLabelText("Cycle"), { target: { value: "" } });
    expect(screen.getByRole("option", { name: "Cycle 2: Spring" })).toBeInTheDocument();
  });
});

describe("the agenda", () => {
  it("opens the details of a week, with a way to its month", async () => {
    await openApp("?view=agenda");
    const row = await screen.findByRole("button", { name: /^Week 3 .*This week$/ });
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    const details = within(document.getElementById(row.getAttribute("aria-controls")!)!);
    expect(details.getByText("Monday, December 21, 2026")).toBeInTheDocument();
    expect(details.getByText("Week 3 of cycle 8")).toBeInTheDocument();
    expect(details.getByText("This week, 3 days left")).toBeInTheDocument();
    fireEvent.click(details.getByRole("button", { name: "Open December" }));
    expect(await screen.findByRole("heading", { name: "December 2026" })).toHaveFocus();
  });

  it("can cross out past weeks or not", async () => {
    await openApp("?view=agenda");
    fireEvent.click(await screen.findByLabelText("Show past weeks"));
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
      const goal = screen.getByRole("textbox", { name: "Name for cycle 1" });
      goal.focus();
      expect(goal).toHaveValue("Kickoff");
      fireEvent.change(goal, { target: { value } });
      press(key);
      expect(goal).toHaveValue("Kickoff");
    }
    expect(localStorage.getItem("cycle-names-2026")).toBe('{"1":"Kickoff"}');
  });

  it("come with a notice when the stored value cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("cycle-names-2026", "{broken");
    await openApp();
    expect(screen.getByText(/^The saved cycle names for 2026 can’t be read\./)).toBeInTheDocument();
    click("2027");
    expect(screen.queryByText(/can’t be read/)).not.toBeInTheDocument();
    writeGoal(0, "Fresh start");
    expect(goals()[0]).toHaveValue("Fresh start");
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
    click("Günleri gör");
    expect(await screen.findByRole("button", { name: "Önceki ay, Kasım 2026" })).toBeInTheDocument();
  });
});
