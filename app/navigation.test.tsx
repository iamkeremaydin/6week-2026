import { act, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { click, openApp, selected, setUpApp, strip, title } from "@/test/app";

// Thursday of week 3 in cycle 4 of 2027
setUpApp(new Date(2027, 5, 10, 12));

const address = () => window.location.search;
const openCycle = (number: number) => click(new RegExp(`^Open cycle ${number}`));
const inStrip = () => strip().findIndex((part) => part.hasAttribute("aria-current")) + 1;
const goBack = () => act(() => window.history.back());

describe("the navigation", () => {
  it("is the same in every view and says where the visitor is", async () => {
    await openApp();
    for (const [view, heading] of [["Month", "June 2027"], ["Agenda", "2027 agenda"], ["Year", "2027"]]) {
      click(view);
      expect(title()).toBe(heading);
      expect(screen.getByRole("button", { name: view })).toHaveAttribute("aria-current", "page");
      expect(screen.getByRole("button", { name: "2027" })).toHaveAttribute("aria-pressed", "true");
    }
    openCycle(3);
    expect(screen.getByRole("button", { name: "Year" })).toHaveAttribute("aria-current", "true");
  });

  it("keeps the view and the place when the year changes", async () => {
    await openApp("?cycle=5&view=month&month=8");
    click("2026");
    expect(title()).toBe("August 2026");
    click("Agenda");
    click("2027");
    expect(title()).toBe("2027 agenda");
    expect(selected()).toBe("5");
  });
});

describe("the selected cycle", () => {
  it("goes along from the year to a cycle, the month and the agenda", async () => {
    await openApp();
    openCycle(5);
    expect(screen.getByRole("heading", { level: 1, name: "Cycle 5" })).toHaveFocus();
    expect(inStrip()).toBe(5);
    click("Month");
    expect(title()).toBe("July 2027");
    expect([selected(), inStrip()]).toEqual(["5", 5]);
    click("Next month: August 2027");
    click("Agenda");
    expect([selected(), inStrip()]).toEqual(["5", 5]);
    // The month seen last is still one of this cycle
    click("Month");
    expect(title()).toBe("August 2027");
    click("Year");
    expect(selected()).toBe("5");
  });

  it("follows the month", async () => {
    await openApp("?cycle=5&view=month&month=8");
    click("Next month: September 2027");
    expect([selected(), inStrip()]).toEqual(["6", 6]);
    expect(address()).toBe("?cycle=6&view=month&month=9");
    click("Previous month: August 2027");
    // Two of its days are in August, so it stays
    expect(selected()).toBe("6");
  });

  it("is chosen in the year strip, in the same view", async () => {
    await openApp("?view=month");
    act(() => strip()[1].click());
    expect(title()).toBe("February 2027");
    expect(selected()).toBe("2");
    click("Agenda");
    act(() => strip()[6].click());
    expect(title()).toBe("2027 agenda");
    expect(selected()).toBe("7");
  });

  it("comes into view in the agenda also when it is over", async () => {
    await openApp("?cycle=2");
    click("Agenda");
    expect(selected()).toBe("2");
    expect(screen.getByLabelText("Show past weeks")).toBeChecked();
  });

  it("is that of today after the button for it", async () => {
    await openApp("?year=2026&cycle=2");
    click("Today");
    expect(screen.getByRole("heading", { level: 1, name: "Cycle 4" })).toBeInTheDocument();
    expect(address()).toBe("?cycle=4");
    click("Month");
    click("Next month: July 2027");
    click("Today");
    expect(title()).toBe("June 2027");
  });
});

describe("the arrows", () => {
  it("lead through the cycles of both years", async () => {
    await openApp("?year=2026&cycle=7");
    click("Next cycle: Cycle 8");
    click("Next cycle: cycle 1 of 2027");
    expect(address()).toBe("?cycle=1");
    click("Previous cycle: cycle 8 of 2026");
    expect(address()).toBe("?year=2026&cycle=8");
  });

  it("count every quick click, also before the page has followed", async () => {
    await openApp("?cycle=2");
    const press = (name: RegExp, times: number) => {
      const button = screen.getByRole("button", { name });
      for (let i = 0; i < times; i++) button.click();
    };
    act(() => press(/^Next cycle/, 3));
    expect(address()).toBe("?cycle=5");
    // There and back again, and then on to another view
    act(() => {
      press(/^Next cycle/, 1);
      press(/^Previous cycle/, 2);
      press(/^Month$/, 1);
    });
    expect(address()).toBe("?cycle=4&view=month&month=6");
    act(() => press(/^Next month/, 9));
    expect(title()).toBe("December 2027");
  });

  it("stop at both ends of the calendar and hand on the focus", async () => {
    await openApp("?cycle=7");
    act(() => screen.getByRole("button", { name: "Next cycle: Cycle 8" }).focus());
    click("Next cycle: Cycle 8");
    expect(screen.getByRole("button", { name: "Next cycle" })).toBeDisabled();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });

  it("walk from December 2026 to January 2027", async () => {
    await openApp("?year=2026&view=month&month=12");
    click("Next month: January 2027");
    expect(title()).toBe("January 2027");
  });
});

describe("the back button", () => {
  it("returns to the previous view, with the focus on the cycle that was open", async () => {
    await openApp();
    openCycle(3);
    click("Next cycle: Cycle 4");
    expect(address()).toBe("?cycle=4");
    click("Month");
    click("Next month: July 2027");
    expect(address()).toBe("?cycle=4&view=month&month=7");

    goBack();
    expect(await screen.findByRole("heading", { name: "Cycle 4", level: 1 })).toBeInTheDocument();
    goBack();
    await screen.findByRole("heading", { name: "2027", level: 1 });
    await waitFor(() => expect(screen.getByRole("button", { name: /^Open cycle 4/ })).toHaveFocus());
    act(() => window.history.forward());
    await screen.findByRole("heading", { name: "Cycle 4", level: 1 });
  });

  it("understands the addresses of earlier versions", async () => {
    await openApp("?year=2026&cycle=2&view=month&month=3");
    expect(title()).toBe("March 2026");
    expect(selected()).toBe("2");
  });
});
