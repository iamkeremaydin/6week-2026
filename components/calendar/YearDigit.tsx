/**
 * The digits of the supported years as single strokes, in a box of 100 by 100 that is stretched over two cycles.
 * Strokes and not a font, because a stroke keeps its width when its box is stretched.
 */
export const DIGITS: Record<string, string> = {
  0: "M50 0C84 0 100 20 100 50S84 100 50 100 0 80 0 50 16 0 50 0Z",
  2: "M0 27C1 10 20 0 50 0S100 9 100 26C100 47 70 53 42 64 12 76 0 86 0 100H140",
  6: "M90 0C36 8 0 36 0 67C0 88 21 100 50 100S100 88 100 67 79 37 50 37 0 48 0 67",
  7: "M-40 0H100C76 32 40 78 6 160",
};

/** One digit of the year. It fills the place that its element gives it. */
export function YearDigit({ digit }: { digit: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d={DIGITS[digit]} />
    </svg>
  );
}
