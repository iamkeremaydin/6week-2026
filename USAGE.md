# Usage Guide

Comprehensive guide to using the 6+1 Week Cycle Calendar component.

## Table of Contents

- [Quick Start](#quick-start)
- [Component API](#component-api)
- [Hook API](#hook-api)
- [Core Functions](#core-functions)
- [Examples](#examples)
- [Customization](#customization)

## Quick Start

The calendar is a whole page. `app/page.tsx` shows how it is put together: `useToday` gives the date, `usePlace` keeps the visitor's place in the address, and `CalendarView` shows it.

The length of a cycle can be changed there:

```tsx
<CalendarView
  {...props}
  workWeeks={4} // 4 weeks of work
  restWeeks={2} // 2 weeks of rest
/>
```

## Component API

### CalendarView

The page with its three levels: the year, a cycle, and the days as months or a list.

#### Props

```typescript
interface CalendarViewProps {
  today: Date;
  defaultYear: number;             // Shown until the visitor picks a year
  place: Place;                    // Year, cycle and view, see lib/calendar/place.ts
  onOpen: (place: Place) => void;  // One level deeper
  onChange: (place: Place) => void; // Another place on the same level
  onGoUp: (parent: Place) => void; // One level up
  workWeeks?: number;              // Default: 6
  restWeeks?: number;              // Default: 1
  weekStartsOn?: 0 | 1;            // Default: 1 (Monday)
}
```

`CalendarView` needs `LanguageProvider` and `LazyMotion` around it, as in `app/layout.tsx`. It fills the width of the page and sets `data-week` on `<html>`, which gives the page its color in a rest week.

The parts inside it (`YearPlan`, `CycleLevel`, `DaysLevel` and others) share its state and are not meant to be used alone. To build your own interface, use the hook below.

## Hook API

### useCycleLogic

Custom React hook for managing calendar state.

#### Interface

```typescript
interface UseCycleLogicProps {
  year: number;
  cycleStartDate: Date;
  workWeeks?: number;      // Default: 6
  restWeeks?: number;      // Default: 1
  weekStartsOn?: 0 | 1;   // Default: 1
}

interface UseCycleLogicReturn {
  blocks: Block[];                          // All blocks for the year
  filteredBlocks: Block[];                  // Filtered based on filterOptions
  totalCycles: number;                      // Total number of cycles
  currentBlock: Block | undefined;          // Block containing today
  filterOptions: FilterOptions;             // Current filter state
  setFilterOptions: (options: FilterOptions) => void;
  getBlockForDate: (date: Date) => Block | undefined;
  isWorkWeek: (date: Date) => boolean;
  isRestWeek: (date: Date) => boolean;
}
```

#### Example

```tsx
import { useCycleLogic } from "@/hooks/useCycleLogic";

function MyComponent() {
  const {
    blocks,
    filteredBlocks,
    totalCycles,
    currentBlock,
    filterOptions,
    setFilterOptions,
  } = useCycleLogic({
    year: 2026,
    cycleStartDate: new Date(2026, 0, 1),
  });

  return (
    <div>
      <p>Total cycles: {totalCycles}</p>
      <p>Current cycle: {currentBlock?.cycleNumber}</p>
      <button onClick={() => setFilterOptions({ blockType: "work" })}>
        Show only work weeks
      </button>
      {/* Render your custom UI */}
    </div>
  );
}
```

## Core Functions

Pure TypeScript functions for cycle calculations.

### buildSixPlusOneBlocks

Generates all work/rest blocks for a year.

```typescript
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";

const blocks = buildSixPlusOneBlocks(
  {
    cycleStartDate: new Date(2026, 0, 1),
    workWeeks: 6,
    restWeeks: 1,
    weekStartsOn: 1,
  },
  2026
);
// Returns: Block[]
```

### getBlockForDate

Find which block contains a specific date.

```typescript
import { getBlockForDate } from "@/lib/calendar/cycle-logic";

const date = new Date(2026, 5, 15);
const block = getBlockForDate(date, blocks);

if (block) {
  console.log(`${date} is in a ${block.type} week`);
  console.log(`Cycle ${block.cycleNumber}, Week ${block.weekInCycle}`);
}
```

### getCycleNumber

Calculate the cycle number for a date.

```typescript
import { getCycleNumber } from "@/lib/calendar/cycle-logic";

const cycleNum = getCycleNumber(
  new Date(2026, 6, 1),
  new Date(2026, 0, 1),
  7 // cycle length (6 work + 1 rest)
);
```

### Filtering Functions

```typescript
import {
  getBlocksByType,
  getBlocksByCycle,
  getTotalCycles,
} from "@/lib/calendar/cycle-logic";

// Get only work weeks
const workWeeks = getBlocksByType(blocks, "work");

// Get all weeks in cycle 3
const cycle3 = getBlocksByCycle(blocks, 3);

// Count total cycles
const total = getTotalCycles(blocks);
```

### Checking Functions

```typescript
import { isWorkWeek, isRestWeek } from "@/lib/calendar/cycle-logic";

const date = new Date(2026, 3, 15);

if (isWorkWeek(date, blocks)) {
  console.log("Time to work!");
} else if (isRestWeek(date, blocks)) {
  console.log("Time to rest!");
}
```

## Examples

### Example 1: Using the Hook with Custom UI

```tsx
import { useCycleLogic } from "@/hooks/useCycleLogic";
import { format } from "date-fns";

export default function CustomCalendar() {
  const { blocks, currentBlock, totalCycles } = useCycleLogic({
    year: 2026,
    cycleStartDate: new Date(2026, 0, 1),
  });

  return (
    <div>
      <h2>Stats</h2>
      <p>Total cycles: {totalCycles}</p>
      {currentBlock && (
        <p>
          Currently in {currentBlock.type} week
          (Cycle {currentBlock.cycleNumber}, Week {currentBlock.weekInCycle})
        </p>
      )}

      <h2>All Weeks</h2>
      <ul>
        {blocks.map((block, i) => (
          <li key={i}>
            {format(block.start, "MMM d")} - {block.type}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Example 2: Programmatic Calendar Generation

```tsx
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";

// Generate calendar data for an API or export
export async function generateCalendarData(year: number) {
  const blocks = buildSixPlusOneBlocks(
    {
      cycleStartDate: new Date(year, 0, 1),
      workWeeks: 6,
      restWeeks: 1,
      weekStartsOn: 1,
    },
    year
  );

  return {
    year,
    totalCycles: Math.max(...blocks.map(b => b.cycleNumber)),
    blocks: blocks.map(block => ({
      type: block.type,
      cycle: block.cycleNumber,
      week: block.weekInCycle,
      start: block.start.toISOString(),
      end: block.end.toISOString(),
    })),
  };
}
```

## Customization

### Colors and Dark Mode

Colors are roles in `app/styles/tokens.css`, switched by two attributes on `<html>`:

- `data-theme`: `dark` (default) or `light`. The visitor's choice is stored as `preferred-theme`.
- `data-week`: `rest` during a rest week.

```css
:root[data-theme="light"] {
  --rest: oklch(0.82 0.13 64); /* rest weeks */
}
```

[DESIGN.md](./DESIGN.md) lists all roles and the rules for type, spacing and motion.

### Typography

Both fonts are self-hosted with `next/font` in `app/layout.tsx`. A replacement needs the `latin-ext` subset for Turkish.

### Texts

All texts are in `i18n/locales/en.json` and `tr.json`.

## Levels

- **Year:** the cycles with their goals and dates. Type a goal and press Enter to go on to the next cycle. Goals are stored per year in the browser as cycle names (`cycle-names-<year>`). Select a cycle to open it.
- **Cycle:** the weeks of one cycle with their dates. Select a week to open its month.
- **Days:** month or agenda, with filters.

The back button leads one level up. The address of each level can be saved or shared, for example `?year=2027&cycle=3`. Goals are not part of it.

The introduction plays once, on the first visit (`hasSeenIntro`). Replay it from the link under the year.

## Years

The calendar offers the years in `lib/calendar/years.ts` (2026 and 2027) and opens on the current or the nearest one. The calculation itself works for any year.

## Advanced Usage

### Export to ICS/Calendar Format

```typescript
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";
import { format } from "date-fns";

function generateICS(year: number) {
  const blocks = buildSixPlusOneBlocks(
    { cycleStartDate: new Date(year, 0, 1), workWeeks: 6, restWeeks: 1, weekStartsOn: 1 },
    year
  );

  const events = blocks
    .filter(b => b.type === "rest")
    .map(block => {
      return `BEGIN:VEVENT
SUMMARY:Rest Week
DTSTART:${format(block.start, "yyyyMMdd")}
DTEND:${format(block.end, "yyyyMMdd")}
END:VEVENT`;
    })
    .join("\n");

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//6+1 Calendar//EN
${events}
END:VCALENDAR`;
}
```

---

## Performance & Optimization

### React Compiler Optimization

The React 19 Compiler is enabled automatically. It optimizes your components without manual memoization.

**Before (manual optimization):**

```tsx
const expensiveValue = useMemo(() => computeExpensiveValue(data), [data]);
const handler = useCallback(() => handleClick(), []);
```

**After (automatic optimization):**

```tsx
// Just write normal code - the compiler handles it!
const expensiveValue = computeExpensiveValue(data);
const handler = () => handleClick();
```

### LazyMotion Bundle Optimization

Motion animations are lazy-loaded for 40-60% smaller bundle:

```tsx
import { m } from 'motion/react'; // Use 'm' instead of 'motion'

<m.div animate={{ opacity: 1 }}>
  Content
</m.div>
```

The `LazyMotion` wrapper in `app/layout.tsx` handles the rest.

### Bundle Analysis

Analyze your bundle composition:

```bash
npm run analyze
```

This opens an interactive visualization showing:
- Chunk sizes
- Dependency weights
- Optimization opportunities

### Partial Prerendering (PPR)

PPR is enabled for optimal Time to First Byte (TTFB):

```tsx
// Dynamic components are automatically streamed
<Suspense fallback={<Loading />}>
  <DynamicComponent />
</Suspense>
```

Static parts render immediately, dynamic parts stream in.

### Dead Code Detection

Find unused code and dependencies:

```bash
npm run knip           # Detect unused code
npm run knip:fix       # Auto-fix where possible
```

Run this regularly to keep your codebase clean.

---

## Testing

### Unit Tests

```bash
npm test                  # Run Vitest
npm run test:ui          # Interactive test UI
npm run test:coverage    # With coverage report
```

Tests that render the whole page use the helpers in `test/app.tsx`:

```tsx
import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { openApp, setUpApp } from '@/test/app';

setUpApp(new Date(2026, 11, 24));

it('says when rest starts', async () => {
  await openApp();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Rest starts in 46 days.');
});
```

### E2E Tests

```bash
npm run test:e2e         # Run Playwright tests
npm run test:e2e:ui      # Interactive mode
```

Example E2E test (`e2e/calendar.spec.ts`):

```typescript
import { test, expect } from '@playwright/test';

test('opens the months', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'See the days' }).click();
  await expect(page.getByRole('table')).toBeVisible();
});
```

---

For more examples, see the demo page in `app/page.tsx`.

---

**Project**: [6week-2026](https://github.com/iamkeremaydin/6week-2026) by [@iamkeremaydin](https://github.com/iamkeremaydin) | **Demo**: https://6week-2026.vercel.app/

