# Contributing

Thank you for your interest. Please be respectful and constructive. For a larger change, open an [issue](https://github.com/iamkeremaydin/6week-2026/issues) first.

## Set up

Fork the repository, then follow "Run it" in the [README](./README.md) with the address of your fork. Work on a branch of your own. A push to `main` goes live.

## Before a pull request

```bash
npm run build
npm run lint
npm test -- --run
npm run knip
```

- Add tests for new behavior and for fixed bugs.
- Update the documents your change makes wrong. If the interface changes, that includes [DESIGN.md](./DESIGN.md).
- Say what changed and why. Add screenshots for changes to the interface.
- Commit messages start with `feat:`, `fix:`, `docs:`, `refactor:`, `test:` or `chore:`.

## Rules

**The app has live users.** What is stored in their browsers must stay readable: do not rename a key or change a format without reading the old one. The keys are listed in `.claude/rules/stored-data.md`.

**Dates** come only from `lib/calendar/cycle-logic.ts`. The interface never calculates cycles itself.

**TypeScript:** explicit types for props, no `any`. Comments say why, not what.

**React:** the React Compiler is not used, so `useMemo` and `useCallback` still matter. Lint checks the rules of the compiler all the same.

**Styles:** read [DESIGN.md](./DESIGN.md) first.

- Use the color roles from `app/styles/tokens.css` (`--ink`, `--rest`, …), never raw values. They switch with the theme and in rest weeks, so there are no `dark:` variants.
- Styles for calendar parts belong to the file of their area in `app/styles/`, inside `@layer components`.
- Tell work and rest apart by shape as well as color.

**Texts:** add every text to both files in `i18n/locales/`. Write full sentence patterns per language. Do not join fragments, and do not add Turkish suffixes to names or numbers that can change.

**Motion:** CSS for simple changes of state, Motion when an element enters or leaves. Use `m` instead of `motion`, because `LazyMotion` in `app/layout.tsx` loads the features. Respect reduced motion.

## Tests

Tests of the calculation stand next to the code in `lib/` and `hooks/`. Tests of the page are in `app/` and use the helpers in `test/app.tsx`:

```tsx
import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { openApp, setUpApp } from "@/test/app";

setUpApp(new Date(2027, 5, 10));

it("names the current cycle", async () => {
  await openApp("?cycle=4");
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Cycle 4");
});
```

Changes to the interface also need a look in a browser: 360, 768, 1440 and 1920 px, both languages, both themes and a rest week.

By contributing, you agree that your contributions are licensed under the MIT License.
