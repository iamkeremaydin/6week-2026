# 6+1 Week Cycle Calendar

A calendar that divides a year into 8 cycles: six weeks of work, then one week of rest. You give each cycle the name of what you want to get done. In English and Turkish.

**Live:** https://6week-2026.vercel.app/

![The year 2027: eight cycles with their names, dates and weeks](docs/year.png)

## Who it helps

People who want to plan a year in a few large parts, with the rest planned in from the start. It answers two questions: what is this part of the year for, and when is the next rest week? It is not a task list or an appointment calendar.

## The method

Work 6 weeks, rest 1, repeat. Weeks begin on Monday, and the first and last week are cut at the edges of the year. In 2026 and 2027 this gives seven cycles of seven weeks and a closing one of four, which ends with the year.

## How to use it

1. **Year** shows the 8 cycles. Type a name into a row: Enter saves it, Escape cancels.
2. The dates of a cycle open **Cycle**: its weeks day by day, or on a phone as a list.
3. **Month** shows which cycle the days of a month belong to.
4. **Agenda** lists the coming weeks. Open one to see how far away it is.

The cycle you select goes along from view to view, and its name can be changed in all of them. An empty field removes the name, and for 8 seconds you can undo that. Month and Agenda can show only work or only rest weeks. The buttons at the top change the language and the light or dark theme.

In the last cycle of 2026 the calendar opens on 2027, unless 2026 has names.

| One cycle | One month |
| --- | --- |
| ![Cycle 5 with its seven weeks](docs/cycle.png) | ![July 2027, shared by two cycles](docs/month.png) |

## Where your data is

What you write is stored only in the `localStorage` of your browser, and so are the language and the theme. There is no account, and nothing you write is sent to us. It does not appear in another browser or on another device, and clearing your browser data deletes it. The Year view says this below its rows. If the browser does not save data, the page says that instead.

Each year has its own entry, so the names of 2026 and 2027 never mix. **Reset 2027 names**, below the same rows, removes the names of the year on screen after one question, and for 8 seconds you can undo it. The other year, the language and the theme stay. If the stored names of a year are damaged, the page says so, and the reset is the way to start over. Damaged names cannot be recovered.

The address holds only the place, such as `?year=2027&cycle=3`, so a link can be shared without the names.

## Limits

- Only 2026 and 2027.
- No sync between browsers and no export.
- One name of up to 80 characters per cycle.
- The rhythm is always 6 + 1.
- Tested in Chromium, WebKit and Firefox on a desktop computer, not yet on real phones or with screen readers.

## Run and test it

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
| `npm run build`, `npm start` | Production build, and serving it |
| `npm test` | Tests of the calculation and of the whole page (Vitest). Add `-- --run` to run them once |
| `npm run lint` | ESLint |
| `npm run knip` | Finds unused files, exports and dependencies |

There are no browser tests in the repository.

## Structure

```
app/              The page, its styles, and the tests of the whole page
components/       The frame, the four views and the icons
hooks/            The place in the address, today, theme, cycles of a year
i18n/locales/     All texts, one file per language
lib/calendar/     The calculation of the cycles, names, selection and years
lib/              Storage, preferences, language and date formats
test/             Helpers for the tests of the page
```

Built with Next.js, React and TypeScript. The page is static.

- [DESIGN.md](./DESIGN.md): the decisions behind the interface, and its rules
- [CONTRIBUTING.md](./CONTRIBUTING.md): how to work on the code
