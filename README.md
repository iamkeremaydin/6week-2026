# 6+1 Week Cycle Calendar

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-blue)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3-38bdf8)](https://tailwindcss.com/)

A year in 8 cycles: six weeks of work, one week of rest, and a goal for each cycle. In Turkish and English.

**Live:** https://6week-2026.vercel.app/

![The year 2027 in eight cycles with their goals and dates](docs/year.png)

| One cycle, day by day | A month and its goals |
| --- | --- |
| ![Cycle 5 with its seven weeks](docs/cycle.png) | ![July 2027, shared by two goals](docs/month.png) |

## What it does

- **Year:** the 8 cycles with their goals and dates, each as six weeks of work and one of rest.
- **Cycle:** the days of one cycle, week by week. A week opens its month.
- **Month:** the weeks of a month, grouped by goal, and how many days each goal gets.
- **Agenda:** the coming weeks as a list, each with its details.
- **One selection:** the cycle you open stays selected in every view. On larger screens a small strip of the year shows where it is, and leads to the others.
- **Goals:** type one into a cycle in any view. Enter saves, Escape cancels. An empty field removes the goal, and for a few seconds you can undo that.
- **Filter:** only work or only rest weeks, in the month and the agenda.
- 2026 and 2027, each planned on its own. In the last cycle of 2026 the calendar opens on 2027, unless you have goals in 2026. Light and dark (default).
- Made for phones and desktops, and for use with a keyboard.

Goals, language and theme stay in your browser; there is no account and no server that stores them. The address holds only the place, so a link such as `?year=2027&cycle=3` can be saved or shared without the goals.

## Run it

Requires Node.js 26.

```bash
git clone https://github.com/iamkeremaydin/6week-2026.git
cd 6week-2026
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build, and serving it |
| `npm test` | Unit tests and tests of the whole page (Vitest) |
| `npm run test:ui`, `npm run test:coverage` | The same with an interface, or with a coverage report |
| `npm run lint` | ESLint |
| `npm run knip` | Finds unused files, exports and dependencies |
| `npm run analyze` | Shows what is in the bundle |

## Structure

```
app/                  The page, its layout and the tests of the whole page
  styles/             Design tokens, and one file per area
components/
  calendar/           The frame (CalendarView, MainNav, PlaceHead, YearStrip) and the views:
                      YearView, CycleView, MonthView, AgendaView
  icons/
hooks/                Cycles of each year, the place in the address, theme
i18n/locales/         All texts, one file per language
lib/
  calendar/           The calculation (cycle-logic.ts), the selection, helpers for weeks, years on offer
  context/, i18n/     Goals, language and date formats
  storage.ts, preferences.ts   What is kept in the browser
test/                 Helpers for tests that render the page
instrumentation.ts    Tracing with OpenTelemetry on Vercel
```

## Change it

- **Colors:** roles in `app/styles/tokens.css`, one value per theme and for rest weeks. [DESIGN.md](./DESIGN.md) explains them.
- **Texts:** `i18n/locales/en.json` and `tr.json`. A missing key is a type error.
- **Years:** `lib/calendar/years.ts`. The calculation works for any year.
- **Rhythm:** `workWeeks` and `restWeeks` in `app/page.tsx`.

## More

- [DESIGN.md](./DESIGN.md): the idea behind the interface, and its rules
- [CONTRIBUTING.md](./CONTRIBUTING.md): how to work on the code

## License

MIT
