import { describe, expect, it } from "vitest";
import { formatPlace, getLevel, parsePlace } from "./place";

describe("the address of a place", () => {
  it.each([
    ["", "year"],
    ["?year=2027", "year"],
    ["?year=2027&cycle=3", "cycle"],
    ["?cycle=3&view=month&month=5", "days"],
    ["?view=agenda", "days"],
  ])("survives a round trip: %s", (search, level) => {
    const place = parsePlace(search);
    expect(formatPlace(place)).toBe(search);
    expect(getLevel(place)).toBe(level);
  });

  it.each(["?year=2025", "?year=2028", "?year=abc", "?cycle=0", "?cycle=2.5", "?view=week", "?month=5", "?utm_source=x"])(
    "leaves out what the calendar does not have: %s",
    (search) => expect(formatPlace(parsePlace(search))).toBe("")
  );

  it("leaves out a month that does not exist", () => {
    expect(parsePlace("?view=month&month=13")).toMatchObject({ view: "month", month: undefined });
  });
});
