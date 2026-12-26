import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isMoveDue } from "@/lib/address";
import { buildSixPlusOneBlocks, getTotalCycles } from "@/lib/calendar/cycle-logic";
import { leaveFor } from "@/lib/navigate";
import { getTransferUrl } from "@/lib/transfer";
import { click, fields, monthWeeks, names, openApp, plain, press, renderApp, setUpApp, title, writeName } from "@/test/app";

vi.mock("@/lib/navigate", () => ({ leaveFor: vi.fn() }));

const OLD = "https://6week-2026.vercel.app/";
const NEW = "https://6week-2027.vercel.app/";
const KEY = "cycle-names-2027";
const { jsdom } = globalThis as unknown as { jsdom: { reconfigure: (options: { url: string }) => void } };
const visit = (url: string) => jsdom.reconfigure({ url });

const NEW_YEAR = new Date(2027, 0, 1, 0, 1);
setUpApp(NEW_YEAR);

// jsdom keeps one storage for every address, so each test fills it for the address it is about
const store = (values: Record<string, string>) => Object.entries(values).forEach(([key, value]) => localStorage.setItem(key, value));
const everything = () => ({ ...localStorage });
const sentTo = (url: string) => {
  const { origin, pathname, search, hash } = new URL(url);
  return { page: origin + pathname + search, values: Object.fromEntries(new URLSearchParams(hash.slice(1))) };
};
const link = (names: unknown, more: Record<string, string> = {}) =>
  `${NEW}#${new URLSearchParams({ [KEY]: typeof names === "string" ? names : JSON.stringify(names), ...more })}`;
const comeBack = () => act(() => void window.dispatchEvent(new Event("focus")));
const status = () => plain(screen.getByRole("status"));

beforeEach(() => void vi.mocked(leaveFor).mockClear());
afterEach(() => visit("http://localhost:3000/"));

describe("the new address", () => {
  beforeEach(() => visit(NEW));

  it.each([
    ["before New Year", new Date(2026, 11, 26, 12)],
    ["in 2027", new Date(2027, 5, 10, 12)],
    ["later", new Date(2028, 5, 10, 12)],
  ])("shows 2027 only, %s", async (_, now) => {
    vi.setSystemTime(now);
    store({ "cycle-names-2026": '{"1":"Not here"}' });
    await openApp();
    expect(title()).toBe("2027");
    expect(document.title).toBe("6+1 Week Cycle Calendar 2027: Plan the Year in 8 Cycles");
    expect(screen.getByText("6+1 Calendar 2027")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Choose a year" })).not.toBeInTheDocument();
    expect(names()).not.toContain("Not here");
    expect(screen.getByRole("link", { name: "2026 calendar" })).toHaveAttribute("href", `${OLD}?archive=1`);
    expect(leaveFor).not.toHaveBeenCalled();
    click("Agenda");
    expect(title()).toBe("2027 agenda");
    expect(screen.queryByRole("button", { name: /^Plan/ })).not.toBeInTheDocument();
  });

  it.each(["?year=2026", "?year=2026&cycle=3", "?year=2026&view=month&month=12"])("opens 2027 for %s", async (search) => {
    visit(NEW + search);
    await openApp();
    expect(title()).toBe("2027");
  });

  it("begins and ends with 2027", async () => {
    visit(`${NEW}?view=month&month=1`);
    await openApp();
    expect(title()).toBe("January 2027");
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    // The first week has its seven places, four of them before the year
    expect([...monthWeeks()[0].querySelectorAll('[role="cell"]')].map(plain)).toEqual(["", "", "", "", "1", "2", "3"]);
  });

  it("asks before a reset without speaking of another year", async () => {
    store({ [KEY]: '{"1":"Kickoff"}' });
    await openApp();
    click("Reset 2027 names");
    expect(screen.getByRole("group", { name: "1 name for 2027 will be removed." })).toBeInTheDocument();
  });
});

describe("the old address", () => {
  const LAST_DAY = new Date(2026, 11, 31, 23, 59);
  beforeEach(() => visit(OLD));

  it("stays as it is until the end of 2026", async () => {
    vi.setSystemTime(LAST_DAY);
    store({ "cycle-names-2026": '{"1":"Kickoff"}' });
    await openApp();
    expect(title()).toBe("2026");
    expect(document.title).toBe("6+1 Week Cycle Calendar 2026 and 2027: 8 Cycles a Year");
    click("2027");
    expect(title()).toBe("2027");
    expect(screen.queryByRole("link", { name: /^20\d\d calendar$/ })).not.toBeInTheDocument();
    comeBack();
    expect(leaveFor).not.toHaveBeenCalled();
  });

  it("leaves for the new one from 1 January, and leaves its data as it is", async () => {
    const data = {
      "cycle-names-2026": '{ "3": "Yaz planı",  "1":"Kickoff" }',
      [KEY]: '{ "2":"Işık ve gölge İĞŞ" , "8":"Yıl sonu 🎉👩‍💻"}',
      "cycle-names-2025": '{"1":"From an earlier version"}',
      "preferred-locale": "tr",
      "preferred-theme": "light",
      hasSeenIntro: "true",
    };
    store(data);
    visit(`${OLD}?cycle=2&view=month&month=3`);
    renderApp();
    await waitFor(() => expect(leaveFor).toHaveBeenCalled());
    const { page, values } = sentTo(vi.mocked(leaveFor).mock.calls[0][0]);
    expect(page).toBe(`${NEW}?cycle=2&view=month&month=3`);
    expect(Object.keys(values).sort()).toEqual(["cycle-names-2025", "cycle-names-2026", KEY, "preferred-locale", "preferred-theme"]);
    expect(JSON.parse(values[KEY])).toEqual(JSON.parse(data[KEY]));
    expect(values).toMatchObject({ "preferred-locale": "tr", "preferred-theme": "light" });
    expect(everything()).toEqual(data);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("writes nothing for someone who was never there", async () => {
    localStorage.clear();
    renderApp();
    await waitFor(() => expect(leaveFor).toHaveBeenCalled());
    expect(everything()).toEqual({});
  });

  it("opens the front page of 2027 for a place in 2026", () => {
    visit(`${OLD}?year=2026&cycle=3`);
    expect(sentTo(getTransferUrl()).page).toBe(NEW);
    visit(`${OLD}?year=2027&cycle=3`);
    expect(sentTo(getTransferUrl()).page).toBe(`${NEW}?cycle=3`);
  });

  it("waits in an open tab until it is used again and no name is being written", async () => {
    vi.setSystemTime(LAST_DAY);
    store({ "cycle-names-2026": '{"1":"Kickoff"}' });
    await openApp("?year=2027");
    act(() => fields()[1].focus());
    fireEvent.change(fields()[1], { target: { value: "Over midnight" } });
    vi.setSystemTime(NEW_YEAR);
    comeBack();
    expect(fields()[1]).toHaveValue("Over midnight");
    expect(leaveFor).not.toHaveBeenCalled();
    // Enter goes on to the next field, which is still writing
    press("Enter");
    expect(fields()[2]).toHaveFocus();
    expect(leaveFor).not.toHaveBeenCalled();
    act(() => fields()[2].blur());
    await waitFor(() => expect(leaveFor).toHaveBeenCalled());
    expect(sentTo(vi.mocked(leaveFor).mock.calls[0][0]).values[KEY]).toBe('{"2":"Over midnight"}');
  });

  it("takes along what the browser refused to store", async () => {
    vi.setSystemTime(LAST_DAY);
    await openApp("?year=2027");
    const full = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    writeName(4, "Only in this tab");
    expect(sentTo(getTransferUrl()).values[KEY]).toBe('{"5":"Only in this tab"}');
    full.mockRestore();
    click("Reset 2027 names");
    click("Reset");
  });

  it("leaves damaged names behind, where they are", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    store({ [KEY]: '{"1":"Kick' });
    expect(sentTo(getTransferUrl()).values).not.toHaveProperty(KEY);
    expect(localStorage.getItem(KEY)).toBe('{"1":"Kick');
  });

  it("keeps 2026 as an archive", async () => {
    store({ "cycle-names-2026": '{"1":"Kickoff"}', [KEY]: '{"1":"Not here"}' });
    visit(`${OLD}?archive=1`);
    await openApp();
    expect(title()).toBe("2026");
    expect(names()[0]).toBe("Kickoff");
    expect(screen.queryByRole("group", { name: "Choose a year" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "2027 calendar" })).toHaveAttribute("href", "/");
    click("Agenda");
    expect(window.location.search).toMatch(/^\?archive=1&year=2026&view=agenda|^\?archive=1&view=agenda/);
    click("Year");
    expect(new URLSearchParams(window.location.search).get("archive")).toBe("1");
    comeBack();
    expect(title()).toBe("2026");
    expect(leaveFor).not.toHaveBeenCalled();
  });
});

it.each(["http://localhost:3000/", "https://6week-2026-git-main-kerem-aydins-projects.vercel.app/", NEW, `${OLD}?archive=1`])(
  "%s never leads anywhere else",
  async (url) => {
    visit(url);
    await openApp();
    comeBack();
    expect(leaveFor).not.toHaveBeenCalled();
  }
);

describe("the day of the move is that of the visitor", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["Europe/Istanbul", "2026-12-31T20:59:59Z", "2026-12-31T21:00:00Z"],
    ["America/New_York", "2027-01-01T04:59:59Z", "2027-01-01T05:00:00Z"],
  ])("in %s", (zone, before, after) => {
    vi.stubEnv("TZ", zone);
    visit(OLD);
    expect(new Date(after).getHours()).toBe(0);
    expect([before, after].map((time) => isMoveDue(new Date(time)))).toEqual([false, true]);
    visit(NEW);
    expect([before, after].map((time) => isMoveDue(new Date(time)))).toEqual([false, false]);
  });
});

describe("receiving names", () => {
  const SENT = { 1: "Kickoff", 3: "Işık ve gölge İĞŞ", 8: "Yıl sonu 🎉👩‍💻" };

  it("fills an empty year, says so once and cleans the address", async () => {
    visit(link(SENT, { "cycle-names-2026": '{"2":"From 2026"}', "preferred-theme": "light" }));
    localStorage.clear();
    await openApp();
    expect(window.location.href).toBe(NEW);
    expect(names()).toEqual(["Kickoff", "", SENT[3], "", "", "", "", SENT[8]]);
    expect(everything()).toMatchObject({ [KEY]: JSON.stringify(SENT), "preferred-theme": "light", "names-imported": "true" });
    expect(localStorage.getItem("cycle-names-2026")).toBeNull();
    await waitFor(() => expect(status()).toBe("3 names were brought over from the old address."));
  });

  it("only fills cycles without a name, and keeps the choices made here", async () => {
    store({ [KEY]: '{"1":"Mine","2":"Mine too"}', "preferred-theme": "dark" });
    visit(link(SENT, { "preferred-theme": "light", "preferred-locale": "tr" }));
    await openApp();
    expect(names()).toEqual(["Mine", "Mine too", SENT[3], "", "", "", "", SENT[8]]);
    expect(everything()).toMatchObject({ "preferred-theme": "dark", "preferred-locale": "en" });
    await waitFor(() => expect(status()).toMatch(/^2 names were/));
  });

  it("does not bring back names after a reset, a removal or a conflict", async () => {
    visit(link(SENT));
    const { unmount } = await openApp();
    click("Reset 2027 names");
    click("Reset");
    unmount();
    visit(link(SENT));
    const second = await openApp();
    expect(names()).toEqual(Array(8).fill(""));
    expect(window.location.href).toBe(NEW);
    second.unmount();

    // All cycles had a name, so nothing came along, but that visit counts as well
    localStorage.clear();
    store({ "preferred-locale": "en", [KEY]: '{"1":"Mine"}' });
    visit(link({ 1: "Kickoff" }));
    const third = await openApp();
    writeName(0, "");
    third.unmount();
    visit(link({ 1: "Kickoff" }));
    await openApp();
    expect(names()[0]).toBe("");
  });

  it("can come again when the browser did not store them", async () => {
    const full = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    visit(link({ 1: "Kickoff" }));
    const { unmount } = await openApp();
    expect(names()[0]).toBe("Kickoff");
    expect(screen.getByText(/isn’t saving data/)).toBeInTheDocument();
    full.mockRestore();
    expect(localStorage.getItem("names-imported")).toBeNull();
    unmount();
    visit(link({ 1: "Kickoff" }));
    await openApp();
    expect(names()[0]).toBe("Kickoff");
    click("Reset 2027 names");
    click("Reset");
  });

  it("does not count an empty visit", async () => {
    visit(link({}));
    const { unmount } = await openApp();
    expect(localStorage.getItem("names-imported")).toBeNull();
    unmount();
    visit(link({ 2: "Later" }));
    await openApp();
    expect(names()[1]).toBe("Later");
  });

  it.each([
    ["broken JSON", '{"1":"Kick'],
    ["a list", '["Kickoff"]'],
    ["null", "null"],
    ["a number", "7"],
    ["cycles that do not exist", '{"0":"a","9":"b","1.5":"c","-1":"d","__proto__":"e","constructor":"f"}'],
    ["things that are not names", '{"1":5,"2":{"a":1},"3":null,"4":"","5":"  ","6":["x"]}'],
    ["a name without end", JSON.stringify({ 1: "x".repeat(501) })],
  ])("ignores %s", async (_, value) => {
    visit(link(value));
    await openApp();
    expect(names()).toEqual(Array(8).fill(""));
    expect(window.location.href).toBe(NEW);
    expect(Object.keys(everything())).toEqual(["preferred-locale"]);
  });

  it.each([
    ["an oversized fragment", `${NEW}#${KEY}=${encodeURIComponent('{"1":"Kickoff"}')}&junk=${"x".repeat(100_000)}`],
    ["broken encoding", `${NEW}#${KEY}=%E0%A4%A&%&=&&preferred-theme=%`],
    ["unknown keys and values", `${NEW}#hasSeenIntro=x&evil=1&preferred-theme=red&preferred-locale=xx&names-imported=true`],
    ["any other fragment", `${NEW}#calendar`],
  ])("ignores %s", async (_, url) => {
    visit(url);
    await openApp();
    expect(names()).toEqual(Array(8).fill(""));
    expect(window.location.href).toBe(NEW);
    expect(Object.keys(everything())).toEqual(["preferred-locale"]);
  });

  it("keeps the good names of a mixed value, each in one line", async () => {
    visit(link({ 1: "Kickoff", 2: 5, 4: " Two\n lines ", 12: "No" }));
    await openApp();
    expect(names()).toEqual(["Kickoff", "", "", "Two lines", "", "", "", ""]);
  });

  it("does not happen at any other address", async () => {
    visit(link(SENT).replace(NEW, OLD + "?archive=1"));
    const { unmount } = await openApp();
    expect(localStorage.getItem(KEY)).toBeNull();
    unmount();
    visit(link(SENT).replace(NEW, "http://localhost:3000/2027"));
    await openApp();
    expect(names()).toEqual(Array(8).fill(""));
  });
});

it("knows how many cycles a year has", () => {
  for (const year of [2026, 2027]) {
    const blocks = buildSixPlusOneBlocks({ cycleStartDate: new Date(year, 0, 1), workWeeks: 6, restWeeks: 1, weekStartsOn: 1 }, year);
    expect(getTotalCycles(blocks)).toBe(8);
  }
});
