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

### 1. Import and Use

```tsx
import { CalendarView } from "@/components/calendar/CalendarView";

export default function Page() {
  return <CalendarView year={2026} />;
}
```

That's it! You now have a fully functional calendar.

### 2. Customize Configuration

```tsx
<CalendarView
  year={2026}
  cycleStartDate={new Date(2026, 2, 15)}  // Start mid-March
  workWeeks={4}                            // 4 work weeks
  restWeeks={2}                            // 2 rest weeks
  weekStartsOn={0}                         // Sunday
/>
```

### 3. Build Your Own UI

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

- 📅 **Three Views**: Year, Month, Agenda
- 🟡 **Rest at a glance**: The seventh column is always rest, and in a rest week it fills the page
- 🌓 **Light and dark**: Switch in the top-right corner; the choice is kept
- 🔍 **Filterable**: By type (work/rest) or cycle number, in every view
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
  --sun: oklch(0.875 0.165 93);    /* the rest column */
}
```

See [DESIGN.md](./DESIGN.md) for all roles and the contrast they need.

## Cycle Names

Select the name of a cycle in the year view to change it. Enter or leaving the field saves, Escape cancels. Names are stored per year in the browser.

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
│   │   ├── YearTimeline.tsx   # Year view
│   │   ├── MonthGrid.tsx      # Month view
│   │   ├── AgendaList.tsx     # Agenda view
│   │   └── Filters.tsx        # Work/rest and cycle filters
│   └── icons/
├── hooks/
│   └── useCycleLogic.ts   # State management
├── i18n/locales/          # Texts in English and Turkish
└── lib/calendar/
    ├── cycle-logic.ts     # Core functions
    ├── weeks.ts           # Week states, filters, "now"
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

