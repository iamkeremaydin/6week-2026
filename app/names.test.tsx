import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { click, fields, names, openApp, plain, press, selected, setUpApp, writeName } from "@/test/app";

// Thursday of week 3 in cycle 4 of 2027
setUpApp(new Date(2027, 5, 10, 12));

const KEY = "cycle-names-2027";

describe("writing names", () => {
  it("saves with Enter and moves on to the next cycle", async () => {
    await openApp();
    act(() => fields()[0].focus());
    for (const [index, text] of ["Site launch", "Half marathon"].entries()) {
      expect(fields()[index]).toHaveFocus();
      fireEvent.change(fields()[index], { target: { value: ` ${text} ` } });
      press("Enter");
    }
    expect(fields()[2]).toHaveFocus();
    expect(localStorage.getItem(KEY)).toBe('{"1":"Site launch","2":"Half marathon"}');
  });

  it("moves past cycles that have a name, and stops after the last one", async () => {
    localStorage.setItem(KEY, '{"5":"Garden","6":"Autumn"}');
    await openApp();
    writeName(3, "Half marathon");
    expect(fields()[6]).toHaveFocus();
    writeName(7, "Rest well");
    expect(document.body).toHaveFocus();
  });

  it("stays in place after a changed name", async () => {
    localStorage.setItem(KEY, '{"1":"Kickoff"}');
    await openApp();
    writeName(0, "Launch");
    expect(document.body).toHaveFocus();
    expect(localStorage.getItem(KEY)).toBe('{"1":"Launch"}');
  });

  it("saves when the field is left", async () => {
    await openApp();
    act(() => fields()[1].focus());
    fireEvent.change(fields()[1], { target: { value: "Spring" } });
    act(() => fields()[1].blur());
    expect(localStorage.getItem(KEY)).toBe('{"2":"Spring"}');
  });

  it("saves when the back button takes the field away", async () => {
    await openApp();
    click(/^Open cycle 5/);
    act(() => fields()[0].focus());
    fireEvent.change(fields()[0], { target: { value: "Garden" } });
    act(() => window.history.back());
    await screen.findByRole("heading", { level: 1, name: "2027" });
    expect(names()[4]).toBe("Garden");
  });

  it("saves when the page is closed or loaded again", async () => {
    await openApp("?cycle=2");
    act(() => fields()[0].focus());
    fireEvent.change(fields()[0], { target: { value: "Spring" } });
    fireEvent(window, new Event("pagehide"));
    expect(localStorage.getItem(KEY)).toBe('{"2":"Spring"}');
  });

  it("is canceled with Escape", async () => {
    localStorage.setItem(KEY, '{"1":"Kickoff"}');
    await openApp();
    act(() => fields()[0].focus());
    fireEvent.change(fields()[0], { target: { value: "" } });
    press("Escape");
    expect(names()[0]).toBe("Kickoff");
    expect(localStorage.getItem(KEY)).toBe('{"1":"Kickoff"}');
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
  });

  it("does not take the Enter key of an input method for the end", async () => {
    await openApp();
    act(() => fields()[0].focus());
    fireEvent.change(fields()[0], { target: { value: "目" } });
    fireEvent.keyDown(fields()[0], { key: "Enter", isComposing: true });
    expect(fields()[0]).toHaveFocus();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("asks for a name only while the cycle is not over", async () => {
    const asks = () => fields().map(({ placeholder }) => placeholder);
    const { unmount } = await openApp();
    expect(asks()).toEqual([...[1, 2, 3].map((n) => `Cycle ${n}`), ...[4, 5, 6, 7, 8].map((n) => `Name cycle ${n}`)]);
    unmount();
    await openApp("?cycle=3");
    expect(asks()).toEqual(["Cycle 3"]);
  });

  it("shows a name in every view at once", async () => {
    await openApp();
    writeName(5, "Five new clients");
    click(/^Open cycle 6/);
    expect(names()).toEqual(["Five new clients"]);
    writeName(0, "Six new clients");
    for (const view of ["Month", "Agenda", "Year"]) {
      click(view);
      expect(names()).toContain("Six new clients");
    }
  });
});

describe("removing a name", () => {
  const status = () => plain(screen.getByRole("status"));

  it("clears it from the storage and offers to undo it", async () => {
    localStorage.setItem(KEY, '{"1":"Kickoff","2":"Spring"}');
    await openApp();
    writeName(0, "");
    expect(localStorage.getItem(KEY)).toBe('{"2":"Spring"}');
    expect(status()).toMatch(/^The name of cycle 1 was removed: Kickoff/);
    click("Undo");
    expect(names().slice(0, 2)).toEqual(["Kickoff", "Spring"]);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ 1: "Kickoff", 2: "Spring" });
    expect(status()).toBe("");
  });

  it("can be undone from another year and another view", async () => {
    localStorage.setItem(KEY, '{"1":"Kickoff"}');
    await openApp("?cycle=1");
    writeName(0, "  ");
    expect(status()).toMatch(/^The name of cycle 1 was removed/);
    click("2026");
    expect(status()).toMatch(/^The name of cycle 1 of 2027 was removed: Kickoff/);
    click("Undo");
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ 1: "Kickoff" });
    expect(localStorage.getItem("cycle-names-2026")).toBeNull();
  });

  it("is final when the cycle gets a new name, or after a while", async () => {
    localStorage.setItem(KEY, '{"1":"Kickoff","2":"Spring"}');
    await openApp();
    vi.useRealTimers();
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"], now: new Date(2027, 5, 10, 12) });
    writeName(0, "");
    writeName(0, "Launch");
    expect(status()).toBe("");

    writeName(1, "");
    fireEvent.pointerEnter(document.querySelector(".undo-line")!);
    act(() => void vi.advanceTimersByTime(20_000));
    expect(status()).toMatch(/Spring/);
    fireEvent.pointerLeave(document.querySelector(".undo-line")!);
    act(() => void vi.advanceTimersByTime(8000));
    expect(status()).toBe("");
    expect(localStorage.getItem(KEY)).toBe('{"1":"Launch"}');
  });
});

describe("writing and the selection", () => {
  it("selects the cycle that is clicked or written in, but not the next one", async () => {
    await openApp();
    expect(selected()).toBeUndefined();
    fireEvent.click(fields()[4]);
    expect(selected()).toBe("5");
    writeName(5, "Autumn");
    expect(fields()[6]).toHaveFocus();
    expect(selected()).toBe("6");
  });

  it("moves nothing in the month", async () => {
    await openApp("?view=month&month=8&cycle=5");
    const calls = vi.mocked(Element.prototype.scrollIntoView).mock.calls.length;
    fireEvent.click(fields()[1]);
    expect(selected()).toBe("6");
    expect(window.location.search).toBe("?cycle=6&view=month&month=8");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(calls);
  });
});
