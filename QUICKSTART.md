# Quick Start Guide

Get up and running with the 6+1 Week Cycle Calendar in under 5 minutes.

## Installation

Requires Node.js 26.

```bash
# Clone the repository
git clone https://github.com/iamkeremaydin/6week-2026.git
cd 6week-2026

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or the port shown in your terminal)

## Basic Usage

The calendar is a whole page, put together in `app/page.tsx`. Change `workWeeks` and `restWeeks` there for another rhythm, and `lib/calendar/years.ts` for other years.

### Build Your Own UI

```tsx
import { useCycleLogic } from "@/hooks/useCycleLogic";

function MyCalendar() {
  const { blocks, currentBlock, totalCycles } = useCycleLogic({
    year: 2026,
    cycleStartDate: new Date(2026, 0, 1),
  });

  return (
    <div>
      <h1>Total Cycles: {totalCycles}</h1>
      <p>Current: Cycle {currentBlock?.cycleNumber}</p>
      {/* Your custom UI */}
    </div>
  );
}
```

## Key Features

- 📅 **From far to near**: The year in cycles, a cycle in weeks, the days as months or a list
- 🟠 **Rest at a glance**: Rest is always last, round and apricot, and in a rest week it colors the page
- 🌓 **Light and dark**: Switch in the top-right corner; the choice is kept
- 🔍 **Filterable**: The days by type (work/rest) or cycle
- 📱 **Responsive**: Designed separately for phones and desktops

## Testing

```bash
# Unit tests
npm test              # Run Vitest
npm run test:ui       # Open test UI
npm run test:coverage # Run with coverage

# E2E tests
npm run test:e2e      # Run Playwright tests (none in e2e/ yet)
npm run test:e2e:ui   # Run with Playwright UI

# Code quality
npm run lint          # ESLint + React Compiler checks
npm run knip          # Find unused code/dependencies
```

## Common Patterns

### Pattern 1: Show Only Rest Weeks

```tsx
const { setFilterOptions } = useCycleLogic({ year: 2026 });
setFilterOptions({ blockType: "rest" });
```

### Pattern 2: Check if Today is a Work Week

```tsx
const { isWorkWeek } = useCycleLogic({ year: 2026 });
const today = new Date();
if (isWorkWeek(today)) {
  console.log("Time to work!");
}
```

### Pattern 3: Generate ICS Export

```tsx
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";

const blocks = buildSixPlusOneBlocks(
  { cycleStartDate: new Date(2026, 0, 1), workWeeks: 6, restWeeks: 1, weekStartsOn: 1 },
  2026
);
// Process blocks for export
```

## Customization

### Change Colors

Every color is a role in `app/styles/tokens.css`, with one value for each theme and for rest weeks:

```css
:root[data-theme="light"] {
  --paper: oklch(0.985 0.004 255); /* the page */
  --rest: oklch(0.82 0.13 64);     /* rest weeks */
}
```

See [DESIGN.md](./DESIGN.md) for all roles and the contrast they need.

## Cycle Names

Type a goal into a cycle on the first screen. Enter saves and moves on to the next cycle, leaving the field saves, Escape cancels. Goals are stored per year in the browser.

## Project Structure

```
6week/
├── app/
│   ├── page.tsx           # The calendar page
│   ├── layout.tsx         # Root layout
│   └── styles/            # Design tokens and styles
├── components/
│   ├── calendar/
│   │   ├── CalendarView.tsx   # Main container
│   │   ├── YearPlan.tsx       # Level 1: the year
│   │   ├── CycleLevel.tsx     # Level 2: one cycle
│   │   ├── DaysLevel.tsx      # Level 3: days, with filters
│   │   ├── MonthGrid.tsx      # Days as a month
│   │   └── AgendaList.tsx     # Days as a list
│   └── icons/
├── hooks/
│   ├── useCycleLogic.ts   # Weeks and filters
│   └── usePlace.ts        # The visitor's place, kept in the address
├── i18n/locales/          # Texts in English and Turkish
└── lib/calendar/
    ├── cycle-logic.ts     # Core functions
    ├── weeks.ts           # Week states and filters
    ├── years.ts           # The years on offer
    └── types.ts           # TypeScript types
```

## Performance & Quality

### Bundle Analysis

Analyze your bundle size:

```bash
npm run analyze
```

Opens an interactive visualization of your bundle composition.

### React Compiler

The React Compiler is not enabled in the build (see `next.config.ts`), so `useMemo`/`useCallback` still matter. `npm run lint` checks components against the compiler's rules.

### OpenTelemetry

Distributed tracing is enabled via `instrumentation.ts` for production observability.

## Next Steps

- 📖 Read [USAGE.md](./USAGE.md) for detailed examples
- 🛠️ See [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute

## Need Help?

- Check the demo at `app/page.tsx`
- Review tests in `lib/calendar/cycle-logic.test.ts`
- Open an issue on GitHub

---

**You're ready to go!** 🚀

---

**Project**: [6week-2026](https://github.com/iamkeremaydin/6week-2026) by [@iamkeremaydin](https://github.com/iamkeremaydin) | **Demo**: https://6week-2026.vercel.app/

