# Design: one year, one frame

The decisions behind the interface. How to run and build the app is in [README.md](./README.md). Read this before changing anything visual. If the code and this file disagree, one of them is a bug.

## The idea

A visitor sees a year as a whole, divided into six weeks of work and one week of rest. They name what each cycle is for, then follow that name through months and weeks.

Four views answer one question each:

| View | Question | Leads to |
| --- | --- | --- |
| **Year** | How is a year divided, and what is each part for? | A name: write. The rest of the row: Cycle |
| **Cycle** | Which days are the seven weeks of this name, and when do I rest? | A week: Month. Arrows: the next cycle |
| **Month** | Which name do the days of this month belong to? | The dates of a cycle: Cycle. Arrows: the next month |
| **Agenda** | Which weeks come next? | A week: its details, then Month. The dates of a cycle: Cycle |

## Decisions, 26 December 2026

- **One product instead of three levels.** The earlier app zoomed from the year to the days, and each level had its own page, width and controls. Now every view shares one frame, and the way between them is always in the same place.
- **The Year view is the shortest summary of the Agenda.** Eight rows, one per cycle, with three things each: the name, the dates, and the weeks as marks. Someone new sees within five seconds that a year is six weeks of work and one of rest, again and again, and that each part can have a name. Days and rest dates stand in the other views.
- **The method is one sentence at the marks.** "Work 6 weeks, rest 1, repeat." stands above them: the first half over the squares, the second ends over the circle, and the rows repeat it.
- **The time of year is one slim scale beside the rows**, from January to December, on a phone too. Rejected: a stepped line across the year in every row, which needs an explanation, and month names under the marks, which scatter twelve labels.
- **The names lead.** In the Year view a cycle's name is its largest and darkest text, close to its dates.
- **Neutral, with one color.** Surfaces are grey, and blue means rest, nothing else. Rejected: yellow with black, indigo with apricot, navy with sand, dark green, graphite with coral, a hue per cycle, giant digits, eight cards, a multicolored band.
- **No introduction and no explanation.** The sentence at the marks says how the year works, so the animation and "How it works" are gone.
- **Two years.** 2026 and 2027 (`lib/calendar/years.ts`). Each is independent: cycles belong only to their own year.
- **One address per year, from 2027 on.** The new address shows only 2027. The old one shows both years until the visitor's own 1 January 2027, then leads there with the names. 2026 stays readable in an archive at the old address. Rejected: a redirect by the server, because it leaves the names behind.

These are design judgments. They have not been tested with people.

## Frame

- One sheet on a quiet ground: at most 90rem wide and 66rem high, with a margin of 2rem at the sides and a radius of 1.5rem. Inner padding 3rem, and 1.75rem up to 67.5rem.
- Fixed rows: bar, head, year strip, content. **Only the content scrolls.** Head and strip have a fixed height, so no control moves between views.
- **Bar:** product name, navigation (Year, Month, Agenda and the two years), then language and theme together in one quiet place. Where there is only one year, at the new address and in the archive, the switch of the years is absent. The new address has the year in its name: "6+1 Calendar 2027".
- **Head:** the title, one line of facts where there is something to add, and on the right "Today" and the arrows. The arrows are always last. Month and Agenda add the filter.
- **Phones** (up to 42rem): one column across the whole screen, with a margin of 1rem and no frame. Things follow each other: name, dates, then weeks. Nothing stands beside them, and a ground runs to the edges instead of adding a box. Text is at least 1rem, names 1.25rem, targets 3rem. The bar at the bottom holds Year, Month and Agenda; the two years, where there are two, stand beside the title of the Year view. The content starts in the top quarter of the screen. The insets of the device are respected.
- **Low windows** (up to 32rem high: a phone on its side, or strong zoom): the page scrolls as a whole, because fixed rows would leave no room.
- In a rest week the ground, and on phones the bottom bar, take the color of rest.

## Year strip

Cycle, Month and Agenda show the year between head and content: the months, and the eight cycles at the scale of their days. A part leads to its cycle in the same view. The selected one is in ink, today is a tick, and the names stand below. Phones have no strip, because its parts would be too small to read and to press; there the arrows and the Year view lead to the other cycles.

## Selection

One cycle is selected, and every view shows it on the same grey ground.

- Opening a cycle, pressing its part of the strip, or clicking or typing in its name selects it. Moving on with Enter does not.
- Month opens on the month of the selected cycle that has at least seven of its days, or on today's month if today is in the cycle. A month seen before is kept while the cycle is the same. Agenda opens at the selected cycle.
- The selection follows the month: in a month without the selected cycle it moves to the cycle with the most days there.
- Changing the year keeps the view and the place. The Year view then has no selection.
- Without a selection, the cycle of today counts, or else the first.

## A cycle, wherever it appears

- **Name:** always a text field that looks like text, with a pencil after its last word, except in the Year view. Without a name it is a line to write on: "Name cycle 3". A cycle that is over shows its number instead of asking.
- **Saving:** Enter and leaving the field save, and so does closing or reloading the page, or anything that takes the field away. The text belongs to the year it was written in. In the Year view a first name moves on to the next cycle without one. Escape cancels.
- **Clearing** the field removes the name. A line at the bottom says so and offers to undo it for eight seconds, longer while it has the pointer or the focus. After a change of the year it also names the year. Undoing never replaces a name that was written since, here or in another tab.
- **Dates:** full month names, then a chevron on a round ground of its own, so that it reads as a button. They open the cycle, and say so on hover.
- **Rest:** a blue dot and the dates of the rest week, only in Month, because in Cycle and Agenda the week itself stands right beside it. The last cycle has none and says why in every view: "Ends with the year."

## Views

**Year.** The number of the year, one sentence that says what to do, and eight rows. A row is the head of the agenda with its weeks folded into the marks of the logo: a grey square per week of work, a blue circle for rest. The circles line up, and the method stands once above the first row. The last cycle has as many squares as it has weeks, and in place of the circle the words "Ends with the year." The current week is in ink, a week of rest gets a ring. Beside the rows runs the scale of the months: each name stands where its month begins, at the height of the row and of the day in it. The scale is no control, and the ground of a selected row ends before it. Below the rows, on their two columns, stand a note on where the names are kept and the button that resets them. Beside that button the new address and the archive have one quiet link to each other, and the last link leads to the code on GitHub, in a new tab. The links take two lines at most, which with a mouse are 1.75rem high, so that the rows lose nothing. Nothing else belongs here. At 1440 × 900 and above the year fits without scrolling.

**The note and the reset.** The note is the only place that explains where the data lives. It claims what the app does and nothing about the hosting, and it is absent while the browser does not store names, because it would be wrong then. The reset is underlined text that names its year, and is there only while that year has names or damaged data. Its question takes the place of the note, so that nothing above it moves: how many names go, and that the other year stays, where the page has another year. It has no layer of its own, because undo follows. "Cancel" has the focus, and Escape cancels too. After a reset the focus is on "Undo", which brings back every name. Damaged data cannot come back, so there the question says so, and undo is offered only for names written since.

**Cycle.** Its weeks from left to right, rest last and blue, days downwards. A month name stands over the week in which the month begins. The title is the name field. A week opens its month. On phones the weeks are a list with their dates; the month shows the days.

**Month.** Per cycle: name, dates, rest week, and how many days of this month it gets. Beside it its weeks as rows, rest as a blue pill. With a filter the other weeks step back but keep their place. On phones the seven days take the whole width, and the numbers of the weeks are left to screen readers.

**Agenda.** The same head per cycle, beside the list of its weeks. A week opens how far away it is, and the way to its month. Past weeks are hidden until asked for, or until a past cycle is selected; they are crossed out. 2026 ends with an offer to plan 2027, but not in the archive.

**Filter.** All, work or rest, in Month and Agenda. On phones one button opens it, filled with ink while a filter is on.

**First year.** The calendar opens on the year of today. In the last cycle of 2026 it opens on 2027 for people without saved names for 2026. An address that names a year always wins, except where there is only one year.

**The move.** The old address goes away before anything of it is drawn, or, in a tab that stayed open, when it gets the focus back. While a name is being written it waits until the field is left. The new address shows the names from the first moment, and one line at the bottom says for eight seconds how many came along. It uses the place and the look of the undo line, without a button, and never comes back.

## Color

OKLCH roles in `app/styles/tokens.css`. The neutrals have a chroma below .01.

| Role | Use |
| --- | --- |
| `--ground`, `--sheet` | Behind the frame, the frame |
| `--lit`, `--press` | Selected and quiet controls, their pressed state |
| `--ink`, `--ink-2`, `--faint` | Text, quieter text, weeks that a filter sets back. Ink fills mean "today" |
| `--line`, `--bar`, `--mark` | Outlines of controls, bars of work, weeks of work in the Year view |
| `--dock` | The bar at the bottom of phones |
| `--rest`, `--rest-ink`, `--rest-mark` | The week of rest: surface, text on it, small marks |

- Grey ground or an ink bar means selected. Blue and round means rest. An ink fill means today. Color is never the only signal ([WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)): rest is also last, round and named in words.
- Text meets 4.5:1. `--line`, `--mark` and `--rest-mark` meet 3:1 on the sheet and on a selected ground.
- Dark is the default theme. It has the same roles and the same calm: low chroma, no glow, no pure black.

## Type

**Hepta Slab** for titles, names, month names and dates in lists; **Hanken Grotesk** for everything else. Both are self-hosted through `next/font` with `latin` and `latin-ext`. No text is set in capitals.

| Step | Size |
| --- | --- |
| Title | 2.25rem, 1.75rem on tablets, 1.625rem on phones, weight 600; the name of a cycle 1.375rem on phones, in two or more lines if it is long |
| Name | 1.75rem in the Year view (1.5rem on tablets and phones), 1.375rem in Month and Agenda, weight 600; smaller above 36 characters, on phones never below 1.25rem |
| Month names | Up to 3rem in the Cycle view, weight 300 |
| Body | 1rem |
| Small | .875rem, only for the months and names of the year strip and the scale of the Year view; 1rem on phones |

Names take up to 80 characters.

## Texts

Plain sentences that state a fact or an action. Turkish is written, not translated. A missing name is never called missing: the field asks for it.

## Motion

- Changing the view turns the selected cycle into its new form, and the other cycles of the year into their parts of the strip and back (360ms). Another month or cycle in the same view fades in (200ms), without that animation, so that quick clicks on the arrows all count. The pictures of a transition let clicks through.
- The back button of the browser changes the view at once, because browsers may animate that themselves.
- The page does not animate when it opens. `prefers-reduced-motion: reduce` removes all movement, and the view then changes without preparing a transition.

## Access

- Every control works with the keyboard and has a 3px outline on focus. Targets are at least 48px on phones, 28px for the links below the year with a mouse, and 24px in the strip.
- When the control that was used is gone, the focus moves to the title, in the Year view to the cycle that was open, and after a reset to "Undo".
- The content is a focusable region, so that it scrolls with the keyboard. A skip link leads to it.

## Browser support

Baseline: Safari 16.4, Chrome 111, Firefox 128. CSS nesting is not used, because it is newer.

| Feature | Native from (Chrome / Firefox / Safari) | Fallback |
| --- | --- | --- |
| View transitions | 111 / 144 / 18 | The view changes at once |
| Popover | 114 / 125 / 17 | Same element, positioned with CSS; the script handles Escape and outside clicks |
| `scrollbar-gutter` | 94 / 97 / 18.2 | The width of the scrollbar is measured |

## Code

- `app/styles/`: `tokens.css`, `base.css` for elements and the few browser defaults that are taken away, `frame.css` for bar, head and strip, `cycle-parts.css` for what a cycle looks like everywhere, then one file per view.
- `lib/calendar/place.ts` reads and writes the address (`?year=2027&cycle=3&view=month&month=5`), `lib/calendar/selection.ts` decides which cycle and month it means, `hooks/usePlace.ts` keeps both in the history: another view adds an entry, another place in the same view replaces it. The year of today stays out of the address, so the calendar moves on by itself at New Year. A new day waits while a name is being written.
- `lib/address.ts` decides from the host what an address shows, in the browser, because both addresses get the same static pages. `app/2027/` exists for the title and the share preview of the new address; `next.config.ts` leads its host there.
- `lib/transfer.ts` writes and reads the fragment that takes the names along. `components/AddressGate.tsx` leaves the old address, `instrumentation-client.ts` receives before the page renders. The new address treats the fragment as untrusted.
- Saved data keeps its keys and formats, see `.claude/rules/stored-data.md`.
- Dates come only from `lib/calendar/cycle-logic.ts`. The interface never calculates cycles itself. The names of months and weekdays come from the browser (`lib/i18n/dateFormats.ts`).
- An inline script in the document head sets the theme and language before the first paint, also those that come along from the old address.
