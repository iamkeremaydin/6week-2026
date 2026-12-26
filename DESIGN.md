# Design: one year, one frame

The decisions behind the interface. How to run and build the app is in [README.md](./README.md). Read this before changing anything visual. If the code and this file disagree, one of them is a bug.

## The idea

A visitor sees a year as a whole, divided into six weeks of work and one week of rest. They name what each cycle is for, then follow that name through months and weeks.

Four views answer one question each:

| View | Question | Leads to |
| --- | --- | --- |
| **Year** | How is the year divided, and what is each cycle for? | A name: write. The rest of the cell: Cycle |
| **Cycle** | Which days are the seven weeks of this name, and when do I rest? | A week: Month. Arrows: the next cycle |
| **Month** | Which name do the days of this month belong to? | The dates of a cycle: Cycle. Arrows: the next month |
| **Agenda** | Which weeks come next? | A week: its details, then Month. The dates of a cycle: Cycle |

## Decisions, 26 December 2026

- **One product instead of three levels.** The earlier app zoomed from the year to the days, and each level had its own page, width and controls. Now every view shares one frame, and the way between them is always in the same place.
- **The months carry the year.** Two cycles are 14 weeks, so the year is four rows of two cycles, and the rest weeks line up as two blue columns. People recognize the months, and the 6 + 1 rhythm is visible at a glance.
- **The names lead.** In the Year view a cycle's name is its largest and darkest text, close to its dates. Month names are thin and grey: they set the scene.
- **Neutral, with one color.** Surfaces are grey, and blue means rest, nothing else. Rejected: yellow with black, indigo with apricot, navy with sand, dark green, graphite with coral, a hue per cycle, giant digits, eight cards, a multicolored band.
- **No introduction and no explanation.** The columns "6 weeks of work" and "Rest" say how the year works, so the animation and "How it works" are gone.
- **Two years.** 2026 and 2027 (`lib/calendar/years.ts`). Each is independent: cycles belong only to their own year.

These are design judgments. They have not been tested with people.

## Frame

- One sheet on a quiet ground: at most 90rem wide and 66rem high, with a margin of 2rem at the sides and a radius of 1.5rem. Inner padding 3rem, 1.75rem up to 67.5rem, 1.25rem up to 42rem.
- Fixed rows: bar, head, year strip, content. **Only the content scrolls.** Head and strip have a fixed height, so no control moves between views.
- **Bar:** product name, navigation (Year, Month, Agenda and the two years), then language and theme together in one quiet place.
- **Head:** the title, one line of facts, and on the right "Today" and the arrows. The arrows are always last. Month and Agenda add the filter.
- **Phones** (up to 42rem): the sheet fills the screen, the navigation is a bar at the bottom, and the insets of the device are respected.
- **Low windows** (up to 32rem high: a phone on its side, or strong zoom): the page scrolls as a whole, because fixed rows would leave no room.
- In a rest week the ground, and on phones the bottom bar, take the color of rest.

## Year strip

Cycle, Month and Agenda show the year between head and content: the months, and the eight cycles at the scale of their days. A part leads to its cycle in the same view. The selected one is in ink, today is a tick. Below the parts stand their names, on phones their numbers.

## Selection

One cycle is selected, and every view shows it on the same grey ground.

- Opening a cycle, pressing its part of the strip, or clicking or typing in its name selects it. Moving on with Enter does not.
- Month opens on the month of the selected cycle that has at least seven of its days, or on today's month if today is in the cycle. A month seen before is kept while the cycle is the same. Agenda opens at the selected cycle.
- The selection follows the month: in a month without the selected cycle it moves to the cycle with the most days there.
- Changing the year keeps the view and the place. The Year view then has no selection.
- Without a selection, the cycle of today counts, or else the first.

## A cycle, wherever it appears

- **Name:** always a text field that looks like text, with a pencil after its last word. Without a name it is a line to write on: "Name cycle 3". A cycle that is over shows its number instead of asking.
- **Saving:** Enter and leaving the field save. In the Year view a first name moves on to the next cycle without one. Escape cancels.
- **Clearing** the field removes the name. A line at the bottom says so and offers to undo it for eight seconds, longer while it has the pointer or the focus.
- **Dates:** full month names with a chevron. They open the cycle.
- **Rest:** a blue dot and the dates of the rest week. The last cycle has none and says "This cycle ends with the year."

## Views

**Year.** Per cycle: thin month names where their days begin, a bar of six weeks, the name, the dates, and a blue block with the dates of the rest week. No day numbers: the dates of a cycle are written once and those of its rest once. A month name never reaches the rest column or the edge; it becomes short, or is left out, if there is no room. After the last cycle stands "End of the year". Today is a line. At 1440 × 900 and above the year fits without scrolling.

**Cycle.** The same part of the year, grown: weeks from left to right, rest last and blue, days downwards. A month name stands over the week in which the month begins. The title is the name field. A week opens its month.

**Month.** Per cycle: name, dates, rest week, and how many days of this month it gets. Beside it its weeks as rows, rest as a blue pill. With a filter the other weeks step back but keep their place.

**Agenda.** The same head per cycle, beside the list of its weeks. A week opens its position, how far away it is, and the way to its month. Past weeks are hidden until asked for, or until a past cycle is selected; they can be crossed out. 2026 ends with an offer to plan 2027.

**Filter.** All, work or rest, in Month and Agenda. On phones one button opens it, filled with ink while a filter is on.

**First year.** The calendar opens on the year of today. In the last cycle of 2026 it opens on 2027 for people without saved names for 2026. An address that names a year always wins.

## Color

OKLCH roles in `app/styles/tokens.css`. The neutrals have a chroma below .01.

| Role | Use |
| --- | --- |
| `--ground`, `--sheet` | Behind the frame, the frame |
| `--lit`, `--press` | Selected and quiet controls, their pressed state |
| `--ink`, `--ink-2` | Text, quieter text. Ink fills mean "today" |
| `--line`, `--hair`, `--bar` | Outlines of controls, dividers, bars of work |
| `--rest`, `--rest-ink`, `--rest-mark` | The week of rest: surface, text on it, small marks |

- Grey ground or an ink bar means selected. Blue and round means rest. An ink fill means today. Color is never the only signal ([WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)): rest is also last, round and named in words.
- Text meets 4.5:1. `--line` and `--rest-mark` meet 3:1 on the sheet.
- Dark is the default theme. It has the same roles and the same calm: low chroma, no glow, no pure black.

## Type

**Hepta Slab** for titles, names, month names and dates in lists; **Hanken Grotesk** for everything else. Both are self-hosted through `next/font` with `latin` and `latin-ext`. No text is set in capitals.

| Step | Size |
| --- | --- |
| Title | 2.25rem, 1.75rem on tablets, 1.5 to 1.625rem on phones, weight 600; a long name takes two or more lines at 1 to 1.375rem |
| Name | 1.5rem in the Year view (1.3125rem on phones), 1.375rem in Month and Agenda, weight 600; one step smaller above 36 characters |
| Month names | 1.125 to 1.625rem in the Year view, up to 3rem in the Cycle view, weight 300 |
| Body | 1rem |
| Small | .875 to .9375rem |

Names take up to 80 characters.

## Texts

Plain sentences that state a fact or an action. Turkish is written, not translated. A missing name is never called missing: the field asks for it.

## Motion

- Changing the view turns the selected cycle into its new form, and the other cycles of the year into their parts of the strip and back (360ms). Any other new screen fades in (200ms). The pictures of a transition let clicks through.
- The back button of the browser changes the view at once, because browsers may animate that themselves.
- The page does not animate when it opens. `prefers-reduced-motion: reduce` removes all movement.

## Access

- Every control works with the keyboard and has a 3px outline on focus. Targets are at least 44px on phones and 24px in the strip.
- When the control that was used is gone, the focus moves to the title, or in the Year view to the cycle that was open.
- The content is a focusable region, so that it scrolls with the keyboard. A skip link leads to it.

## Browser support

Baseline: Safari 16.4, Chrome 111, Firefox 128. CSS nesting is not used, because it is newer.

| Feature | Native from (Chrome / Firefox / Safari) | Fallback |
| --- | --- | --- |
| View transitions | 111 / 144 / 18 | The view changes at once |
| Popover | 114 / 125 / 17 | Same element, positioned with CSS; the script handles Escape and outside clicks |
| `scrollbar-gutter` | 94 / 97 / 18.2 | The width of the scrollbar is measured |

## Code

- `app/styles/`: `tokens.css`, `base.css` for elements, `frame.css` for bar, head and strip, `cycle-parts.css` for what a cycle looks like everywhere, then one file per view.
- `lib/calendar/place.ts` reads and writes the address (`?year=2027&cycle=3&view=month&month=5`), `lib/calendar/selection.ts` decides which cycle and month it means, `hooks/usePlace.ts` keeps both in the history: another view adds an entry, another place in the same view replaces it. The year of today stays out of the address, so the calendar moves on by itself at New Year.
- Saved data keeps its keys and formats, see `.claude/rules/stored-data.md`.
- Dates come only from `lib/calendar/cycle-logic.ts`. The interface never calculates cycles itself.
- An inline script in the document head sets the theme and language before the first paint.
