import { describe, expect, it } from "vitest";
import { formatDateRange, type Locale } from "./dateFormats";

/** The pieces that a line can be broken into. */
const pieces = (from: Date, to: Date, locale: Locale) => formatDateRange(from, to, locale).replace(/\u2060/g, "").split(" ");

describe("formatDateRange", () => {
  it.each([
    ["en", ["September\u00a027\u00a0–", "October\u00a03"]],
    ["tr", ["27\u00a0Eylül\u00a0–", "3\u00a0Ekim"]],
  ] as const)("breaks a range only after its dash (%s)", (locale, expected) => {
    expect(pieces(new Date(2027, 8, 27), new Date(2027, 9, 3), locale)).toEqual(expected);
  });

  it("keeps a range within one month on one line", () => {
    expect(pieces(new Date(2027, 1, 8), new Date(2027, 1, 14), "en")).toEqual(["February\u00a08–14"]);
    expect(pieces(new Date(2027, 1, 8), new Date(2027, 1, 14), "tr")).toEqual(["8–14\u00a0Şubat"]);
  });
});
