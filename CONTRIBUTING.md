# Contributing to 6+1 Week Cycle Calendar

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Code of Conduct

Be respectful, inclusive, and constructive in all interactions.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/iamkeremaydin/6week-2026.git
   cd 6week-2026
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### Running Locally

```bash
npm run dev              # Start development server
npm run lint             # ESLint + React Compiler checks
npm run test             # Unit tests (Vitest)
npm run test:e2e         # E2E tests (Playwright)
npm run knip             # Detect unused code
npm run analyze          # Bundle size analysis
```

### Making Changes

1. **Write your code** following the project's conventions
2. **Add tests** for new features or bug fixes
3. **Update documentation** if needed
4. **Run tests and linting** before committing
5. **Commit with clear messages**:
   ```bash
   git commit -m "feat: add new feature"
   git commit -m "fix: resolve bug in component"
   git commit -m "docs: update README"
   ```

### Commit Message Convention

We follow conventional commits:

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

## Project Structure

```
6week/
├── app/                # Next.js app directory
│   ├── layout.tsx     # Root layout: fonts, language, theme
│   ├── page.tsx       # The calendar page
│   ├── globals.css    # Imports Tailwind and the files in styles/
│   └── styles/        # Design tokens and one file per area
├── components/
│   ├── calendar/      # The page: headline, introduction, controls and the three views
│   ├── icons/         # Icons
│   ├── Popover.tsx    # Panel next to a button, sheet on phones
│   └── SystemControls.tsx # Language and theme
├── hooks/             # Custom React hooks
├── i18n/locales/      # All texts, one file per language
├── lib/
│   ├── calendar/      # Cycle calculation and week helpers
│   ├── context/       # Cycle names
│   ├── i18n/          # Language provider and date formats
│   └── preferences.ts # Stored language and theme
├── test/              # Helpers for tests that render the page
└── ...
```

## Code Guidelines

### TypeScript

- Use TypeScript for all new files
- Define explicit types for props and return values
- Use interfaces for object types
- Avoid `any` - use `unknown` if type is truly unknown

```typescript
// Good
interface Props {
  year: number;
  onSelect: (date: Date) => void;
}

// Avoid
const props: any = { ... };
```

### JSDoc Documentation

- Add JSDoc comments to all exported functions
- Include parameter descriptions and return types
- Add example usage where helpful
- See `lib/calendar/cycle-logic.ts` for reference

```typescript
// Good
/**
 * Builds an array of work/rest blocks for a given year.
 * 
 * @param config - Configuration object containing cycle parameters
 * @param year - The calendar year to generate blocks for
 * @returns Array of Block objects covering the specified year
 * @example
 * ```ts
 * const blocks = buildSixPlusOneBlocks({
 *   cycleStartDate: new Date(2026, 0, 1),
 *   workWeeks: 6,
 *   restWeeks: 1
 * }, 2026);
 * ```
 */
export function buildSixPlusOneBlocks(config: CycleConfig, year: number): Block[] {
  // implementation
}

// Avoid - no documentation
export function buildSixPlusOneBlocks(config: CycleConfig, year: number): Block[] {
  // implementation
}
```

### React Components

- Use functional components with hooks
- Keep components focused and single-purpose
- Extract reusable logic into hooks
- Use `"use client"` directive when needed

```tsx
"use client";

import { useState } from "react";

export function MyComponent({ initialValue }: { initialValue: number }) {
  const [value, setValue] = useState(initialValue);
  // ...
}
```

### Styling

Read [DESIGN.md](./DESIGN.md) first. It explains the idea behind the interface and the rules for color, type, spacing and motion.

- Use the color roles from `app/styles/tokens.css` (`--ink`, `--rest`, …), never raw values. They switch with the theme and in rest weeks, so there are no `dark:` variants.
- Put styles for calendar parts in the file of their area in `app/styles/`, inside `@layer components`. Use Tailwind utilities for one-off layout.
- Tell work and rest apart by shape as well as color.
- Check 360, 768 and 1440 px, both languages, both themes and a rest week.

### Texts

- Add every text to both files in `i18n/locales/`. A missing key is a type error.
- Write full sentence patterns per language. Do not join fragments, and do not add Turkish suffixes to names or numbers that can change.

### Animations

- Use CSS for simple state changes, and Motion when an element enters or leaves
- Use `m` instead of `motion` for all animated elements
- Animations explain a change and last 150-300 ms
- Respect reduced motion: `MotionConfig` in `CalendarView` and `base.css` handle it

```tsx
import { m } from 'motion/react';

<m.div exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
  {/* ... */}
</m.div>
```

**Note:** `LazyMotion` is already configured in `app/layout.tsx` - all motion components will be automatically optimized.

## Testing

### Writing Unit Tests

- Write tests for all core logic functions
- Test edge cases and error conditions
- Use descriptive test names
- Keep tests focused and readable

```typescript
import { describe, it, expect } from 'vitest';
import { buildSixPlusOneBlocks } from './cycle-logic';

describe("buildSixPlusOneBlocks", () => {
  it("should generate correct number of blocks for a year", () => {
    const blocks = buildSixPlusOneBlocks(config, 2026);
    expect(blocks.length).toBeGreaterThan(0);
  });
});
```

### Writing E2E Tests

Create tests in the `e2e/` directory:

```typescript
import { test, expect } from '@playwright/test';

test('calendar loads correctly', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
```

### Running Tests

```bash
# Unit tests
npm test                  # Run Vitest
npm run test:ui          # Interactive UI
npm run test:coverage    # Coverage report

# E2E tests
npm run test:e2e         # Run Playwright
npm run test:e2e:ui      # Playwright UI mode

# Code quality
npm run knip             # Find unused code
npm run lint             # ESLint + React Compiler
```

## Performance & Optimization

### React Compiler

The React 19 Compiler is enabled - it automatically optimizes components:

**DON'T manually memoize:**

```tsx
// ❌ No longer needed
const value = useMemo(() => compute(data), [data]);
const handler = useCallback(() => onClick(), []);
```

**DO write clean code:**

```tsx
// ✅ Compiler handles optimization
const value = compute(data);
const handler = () => onClick();
```

**ESLint will warn** if you write code that prevents compiler optimization.

### Dead Code Detection

Run Knip before submitting:

```bash
npm run knip
```

Remove any unused exports, dependencies, or files it identifies.

## Pull Request Process

1. **Update documentation** if you've made user-facing changes
2. **Ensure all tests pass** and linting succeeds
3. **Update CHANGELOG** if applicable
4. **Submit PR** with a clear description:
   - What changes were made
   - Why they were necessary
   - Any breaking changes
   - Screenshots (for UI changes)

### PR Template

```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How did you test your changes?

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Tests pass
- [ ] Linting passes
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

## Areas for Contribution

### High Priority

- [ ] Performance optimizations
- [ ] Test coverage improvements
- [ ] Documentation enhancements

### Feature Ideas

- [ ] Export calendar to ICS format
- [ ] Print-friendly view
- [ ] Customizable color themes
- [ ] Weekly/daily view modes
- [ ] Multi-user sync (with backend)
- [ ] Mobile app version
- [ ] Calendar sharing/embedding

### Bug Fixes

Check the [Issues](https://github.com/iamkeremaydin/6week-2026/issues) page for reported bugs.

## Questions?

- Open an issue for discussion
- Check existing issues and PRs first
- Be specific about your question or proposal

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to the 6+1 Week Cycle Calendar! 🎉

---

**Project**: [6week-2026](https://github.com/iamkeremaydin/6week-2026) by [@iamkeremaydin](https://github.com/iamkeremaydin) | **Demo**: https://6week-2026.vercel.app/

