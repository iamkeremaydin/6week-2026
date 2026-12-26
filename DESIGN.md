# Design: the year from far to near

The decisions behind the interface. How to run and build the app is in [README.md](./README.md). Read this before changing anything visual. If the code and this file disagree, one of them is a bug.

## The idea

A whole year is overwhelming; eight short cycles are not. The page works like a zoom, from far to near:

1. **Year.** The number of the year, cut by its rest weeks. "This is 2027, and it is mine to plan."
2. **Cycle.** One of these parts, divided into its weeks.
3. **Days.** Month and agenda, for people who need a date.

Each level shows only what belongs to it. A detail that is not needed to understand a level lives one level deeper.

## Decisions, 24 December 2026

**Three levels instead of three equal views.** The earlier first screen showed the whole calendar at once: 53 weeks, 12 months, filters and a view switch. It was correct and felt cramped. The first screen now answers one question: does a newcomer see a year in 8 named, dated parts before anything else?

**Two years.** The calendar offers 2026 and 2027 (`lib/calendar/years.ts`). It opens on the current year, or on the nearest one outside that range. Each year is independent: cycles belong only to their own year, and no text presents a rest week of one year as part of another. Stored names of other years are never touched.

**Palette of the cycle and days levels: indigo and apricot,** ranked by readability, work/rest with color blindness, long use and distinctiveness.

- *Division comes from space, not hue.* Grouping by space makes items count as one unit; color similarity does not ([study](https://journals.sagepub.com/doi/full/10.1177/0956797618822798)). Seven category colors is a [common maximum](https://data.europa.eu/apps/data-visualisation-guide/colour-for-categories); we have eight cycles. So all cycles share one hue.
- *Blue against warm survives red-green color blindness,* the [most common kind](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness).
- *Rest color stays in small shapes on the first screen.* Saturated, bright color [raises arousal](https://pubmed.ncbi.nlm.nih.gov/28612080/) in short lab tests. That large areas tire people over time is our judgment.
- *No claim that a color creates focus or rest.* The [theory is young](https://pmc.ncbi.nlm.nih.gov/articles/PMC4383146/) and the best-known effect [did not hold up](https://link.springer.com/article/10.3758/s13423-020-01772-1).
- *Color is never the only signal,* as [WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) asks. Rest is also last, round and named in words.

Rejected palettes: **yellow** (reads as a warning, brown in the dark theme); **plum and sea** (work and rest merge for red-green color blindness); **pine and apricot** (brown in the dark theme); **navy and sky** (weakest difference); **a hue per cycle**. Rejected first screens: **all weeks at once** (see above); **a staged welcome** (three clicks before the calendar).

These are design judgments. They have not been tested with people.

## Decision, 26 December 2026: the year is the picture

The first screen used to be eight plates under a title. They were equal, so they read as a dashboard, and the year was only a heading. Now the number of the year is the picture and the timeline at once: four digits, two cycles each, on the true scale of the days. Seven rest weeks cut through it. The rhythm of 6 + 1 is visible before anything is read.

**Its colors stand apart from the other levels.** Land seen from above: straw-colored ground, the green of what grows on it, and rest as light. Work is not heavy and rest is not an accent; the rest week is what is left open. The cycle and days levels still have indigo and apricot, so opening a cycle changes the palette. That is a known break, to be settled when those levels are redesigned.

Rejected forms: a strip on the scale of the days (a chart); a field with eight rows (a list); a ring (wastes the width); a score (needs to be explained); a grid of all days (crowded); a path that turns at each rest week (time runs backwards in every second row).

## Principles

1. **One shape, cut into parts.** On the year level the cuts are the rest weeks themselves. On the other levels only the outer corners of the whole are round. Inner corners are square and the cuts are thin, so parts read as one year and not as separate cards.
2. **Work is square, rest is round,** below the year level. There, rest is an opening in the number. Shape and position carry the meaning; color and words repeat it.
3. **One place in ink.** Where you are today has the only ink outline, ink fill or, on the year level, ink line across the drawing. It is also named in words.
4. **The plan is the largest text** after the number of the year. Goals are set larger than dates, dates larger than controls.
5. **In a rest week the page changes color,** below the year level. The apricot spreads over the whole page. Besides the introduction, this is the only theatrical moment.
6. **Full sentences.** Every label is a complete pattern per language. Never join translated fragments, and never attach a Turkish suffix to a name or a number that can change. Turkish addresses the reader as "sen".
7. **Nothing is cut off.** Names wrap. There are no ellipses. On phones scrolling is better than squeezing.

## Color

OKLCH tokens in `app/styles/tokens.css`, switched by two attributes on `<html>`: `data-theme` (`dark` by default, or `light`) and `data-week` (`rest` only during a rest week). Components use roles, never raw values. The year level has its own values, see below.

| Role | Used for | Light | Dark | Light, rest week | Dark, rest week |
| --- | --- | --- | --- | --- | --- |
| `--paper` | Page | `.985 .004 270` | `.2 .035 270` | `.935 .045 72` | `.29 .045 45` |
| `--ink` | Text, today, selected controls | `.27 .085 270` | `.945 .012 270` | `.27 .085 270` | `.95 .02 75` |
| `--ink-2` | Secondary text | `.46 .055 270` | `.77 .03 270` | `.4 .06 270` | `.82 .035 68` |
| `--line` | Outlines of controls; mixed into the work part of the bars | `.62 .045 270` | `.57 .045 270` | `.55 .07 275` | `.65 .05 280` |
| `--field` | Control background | `.945 .012 270` | `.27 .042 270` | `.89 .06 70` | `.36 .048 45` |
| `--plate` | Cycles in the year, work weeks everywhere else | `.915 .036 270` | `.285 .055 270` | `.975 .016 72` | `.36 .045 45` |
| `--rest` | Mixed into the rest part of the bars | `.82 .13 64` | `.81 .095 65` | `.8 .13 62` | `.81 .095 65` |
| `--rest-line` | Rest shapes without text | `.6 .13 55` | `.81 .095 65` | `.55 .12 52` | `.81 .095 65` |
| `--band` | Rest weeks | `.945 .04 75` | `.33 .045 50` | `.89 .07 70` | `.42 .06 48` |
| `--on-band` | Text on `--band` | `.3 .06 45` | `.95 .025 75` | `.3 .06 45` | `.95 .025 75` |

- Text pairs meet 4.5:1. `--line` and `--rest-line` meet 3:1 on `--paper`, so outlines of controls can rely on them. Plates and bands are quieter than that, because their text carries the meaning.
- What has passed is its own color mixed half into the paper, with `--ink-2` text. No opacity, so the text keeps its contrast.
- In a rest week the ink of the light theme stays indigo. The dark page is then a deep brown; that is the price of a dark warm color and lasts one week at a time.

**Year level.** The values apply while no other level is on the page, so also before the first one has loaded. They are the same in a rest week.

| Role | Used for | Light | Dark |
| --- | --- | --- | --- |
| `--paper` | Page | `.966 .009 104` | `.262 .016 178` |
| `--ink` | Names, sentences, today | `.28 .035 185` | `.955 .014 96` |
| `--ink-2` | Dates, months, names of finished cycles | `.45 .03 180` | `.82 .02 115` |
| `--line` | Lines to write on, ticks of the months | `.59 .03 175` | `.66 .024 150` |
| `--land` | Work weeks | `.92 .036 94` | `.32 .02 160` |
| `--figure` | The number, where a cycle has no name | `.8 .056 161` | `.485 .05 164` |
| `--figure-named` | The number, where a cycle has a name | `.67 .078 167` | `.625 .075 165` |
| `--rest-light` | Rest weeks and the lines between weeks | `.998 .002 96` | `.212 .014 184` |

- Text pairs meet 4.5:1, `--line` meets 3:1 on the paper, and the line of today meets 3:1 on every part of the drawing.
- The drawing is separated by lightness, so it stays readable with every kind of color blindness and in gray. The tones of the drawing are quieter than 3:1 against each other (rest to land 1.3, number to land 1.4, named part 2.3 in the light theme), so nothing depends on them alone: the sentence above says the rhythm, and names and dates stand in words.

## Type

| Face | Role |
| --- | --- |
| **Hepta Slab** (variable 1–900) | Titles, cycle numbers, goals, and the dates of weeks and days, all below the year level |
| **Hanken Grotesk** (variable) | Everything else, and all text of the year level: a slab next to the drawn digits would be a second voice |

Both are self-hosted through `next/font` with the `latin` and `latin-ext` subsets, which cover Turkish. `<html lang>` follows the chosen language, so CSS and screen readers treat i/İ and ı/I correctly. No text is set in capitals.

| Step | Size | Use |
| --- | --- | --- |
| Title | 1.25–3.75rem, weight 600 | Days level, the `h1`. On the year level the drawing shows it and the `h1` is for screen readers |
| Goal | 1.0625–1.625rem, weight 650 on the year level; 1.1875–2.25rem, weight 600 below it, up to 3.5rem on the cycle level; one step smaller above 36 characters | Every level; the largest text in its cycle |
| Cycle number | Light, with the word ("Cycle 5"), as the `h1` above the goal | Cycle level |
| Lead | 1.125–1.625rem | The sentence above the year |
| Body | 1rem | Also controls and labels of weeks |
| Small | .875–.9375rem | Months, notes and marks such as "Today" |

## Space and shape

- 4px base. Page gutter 1rem on phones, 1.5rem from 48rem, then `clamp(2.5rem, 4.5vw, 6rem)` from 64rem, on the year level `clamp(2.5rem, 2.8vw, 4rem)`, because its width is its scale. Everything on a page shares its left and right edge.
- Separate groups stand at least 24px apart, 16px on phones. Text stays at least 12px from the edge of the shape it stands in. A page rather scrolls than squeezes.
- Dates, goals, sentences and buttons are at least 16px, labels and notes at least 14px. Only the dates under the horizontal year grow with the window from 14 to 16px, so that a range fits under six weeks. Running text stays under 70 characters per line.
- Everything is said once per screen. What is needed only sometimes stands one level deeper: in the details of a week, behind "Filter", or at the end of the page.
- Below the year level, cuts are 6px on phones and 8px from 40rem. The outer corners are 1.5rem and 2rem.
- Controls are pills. The years in the top line are words, the chosen one underlined. Notices have a radius of 8px.
- No shadows except under popovers. No gradients.
- Touch targets are at least 44 × 44px on phones and 40px high with a mouse.

## Time and goals

The question behind every view is how much time goes to which goal. So a goal never stands alone: its dates are next to it, the cycle says its length in calendar days, and a month says how it is shared.

- Counts are calendar days, split into work and rest. They come from `lib/calendar/weeks.ts`; the goals of a month always add up to the whole month.
- The name of a goal is edited the same way in every view (`GoalField.tsx`). Below the year level a cycle without a goal shows its number and "Write a goal" in the place of the name, or "No goal" once it is over; the field stays open. The year level says less, see there.
- An empty goal is an open field on a thin line, a line to write on (`--ink-2` at 75%, at least 3:1). A named goal is one button: the name with a small pencil after its last word, visible without hovering. On the year level the pencil waits for the pointer, where there is one, because eight at once are louder than the names. A line under names was tried first, but it can also be read as a divider. The button is called "Edit the goal of cycle 3: …" and is only as wide as the name, at least 44px high, so that the free part of a plate opens the cycle.

## Year level

Order: brand, years, language and theme in one line; one sentence; the year; the status, and two quiet links to the months and the introduction. The sentence explains the rhythm, gives the date of the first rest week if the year has not begun, and says what to do. In a running year that already has a goal, and in a year that is over, the status takes its place: someone who comes back first needs to know where they are and what comes next. This is decided on arrival, so nothing moves while the first goal is being written.

**The number.** Drawn strokes and not a font (`YearDigit.tsx`), because a stroke keeps its width when a digit is stretched. Two cycles make up one digit, so a rest week falls through the middle of each digit and between two of them. Every length comes from the days of the cycles. A new year needs its digits in `DIGITS`; a test checks this.

**From 75rem** time runs from left to right, with the months above, and the number takes the height that is left, so that the page fits without scrolling at 1440 × 900 and 1920 × 1080. **Below that** it runs from top to bottom: the digits stand under each other at a fixed height per day, and the names stand beside them. There the months are left out, because the dates say the same.

**Slice.** The part of a cycle: its land with a line between the weeks, its name and its dates. The whole slice opens the cycle; the name is a field on top of it. No cycle number: the position and the dates say it, and screen readers hear it.

**Rest week.** An opening in the land that runs past the names to the edge. The next one says so with its dates, inside the opening, from 75rem. On phones the sentence above says it.

**Name.** A name gives its part of the number the full color, so the year fills up as it is planned. Only one field speaks: the first open cycle without a name says "Write here" on a stronger line, the others are empty lines. A finished cycle without a name shows only its dates; its field appears with the pointer or the keyboard. An empty name is a text field that is always open; a named one opens in its place with the name selected, so there is no dialog. Enter saves. After a first name it moves on to the next cycle without one, after a changed name it returns to the button. Leaving the field saves, Escape cancels, and an empty field changes nothing. The goal is stored as the name of the cycle.

**The last cycle.** The calendar calculation cuts it off at 31 December, before its rest week. Its land is as short as its days. It is never shown as an error or as missing something.

**Today.** One thin ink line at its day with the word "Today", on the side that has room. While the year is running, the names of finished cycles have `--ink-2` text. In a year that is over or has not begun, all cycles look the same.

**Status.** Only about the displayed year: today, and the next rest week or, after the last one, the days until the year ends. The words about today open the current cycle. They name its number and not its goal, because the goal stands next to the line of today. At the end of 2026 it offers to plan 2027. Before the year starts it counts the days.

**Text.** Each sentence gives a fact, a date or an action. No slogans, and nothing about what is missing. The Turkish text is written first; the English says the same things on its own terms.

**Introduction.** On the first visit the number appears whole, the rest weeks open through it one after the other, and then the words come: three steps, 1.65 seconds. The page is complete and usable from the start; only `clip-path` and opacity change. Escape, a press on the year, or a skip button that shows itself when it gets the focus ends it. It is stored as seen when it starts (`hasSeenIntro`). Anyone with stored names, theme, language or the old naming hint never sees it unasked. A link under the year replays it. If the browser cannot store that it was seen, it does not play.

## Cycle level

The product name, the language and the theme lead only the year. On the levels below they would stand between the visitor and the content, so language and theme wait at the end of the page, below the first screen.

The parts of the year become parts of a cycle. Order: way back, name of the cycle with arrows to its neighbors, goal, dates and length, the weeks, a link to the agenda. The arrows stand beside the name, as in the month, so they need no words. How many days of a month the goal gets is said in that month.

**Weeks.** From 64rem the weeks stand side by side: up to six square parts, then a round one. A closing cycle keeps the width of its weeks and leaves the rest free. The dates of all weeks break at the same place. Below 64rem each week is a row. A week opens its month. Every week keeps its number: without it, a week had to be counted. From 64rem the weeks fill the rest of the window.

**Rest week.** Round on all corners, `--band`, last, and named in words.

**Today.** An ink outline, "Week 3: this week, 4 days left", and quieter finished weeks while the cycle is running.

**Goal.** The same as on the year level. Enter saves and returns to the button.

**Getting back.** The address holds the place (`lib/calendar/place.ts`, `hooks/usePlace.ts`): `?year=2027&cycle=3`, `&view=month&month=5`. Going deeper adds an entry to the browser history. Another cycle, month or year on the same level replaces it, so the back button always leads up. The year returns to the same scroll position with the focus on the cycle that was open last. A year equal to the default stays out of the address, so the calendar moves on by itself at New Year.

**Transition.** The opened part grows into its weeks (350ms) and shrinks back into its place. The browser's own back button changes the level at once, because browsers may animate that themselves.

## Days level

For people who need a date. Reached from a cycle (then filtered to that cycle), or from one quiet link under the year. Month and agenda are two forms of the same level, so the switch between them keeps the place. The title and its controls share one line, from 40rem. Filters, the explanation and the legend exist only here. The explanation and the legend are closed until asked for, because they are read once and not on every visit.

**Month.** Each goal is one band across its weeks. At the top of the band stand its name and the answer to the question of the month: "7 days of work, 7 days of rest in February". It names the month, because without it the days read as the total of the goal. It counts the calendar days of this month only, the bands together always add up to the whole month, and it ignores the filter. Next to it are the dates of the goal, with its number if it has no name, and the dates of its rest week if that lies in a later month. The weeks of work have no label; only rest is named. Work fills the band; the rest week is an apricot pill inside it, because it belongs to the goal. A band that goes on in another month has square corners on that side. The name in the band is the same field as on the year level. Days of the months around this one stay empty, because they do not count here; in days of another year the band is missing too, because they belong to no cycle. On phones the bands reach from edge to edge, and the dark shape alone marks today. The arrows stand next to the name of the month and stop at January 2026 and December 2027.

**Agenda.** One shape per cycle, cut into its weeks, beside its goal with number and dates. From 48rem the goal stays in view while its weeks scroll by. Its dates describe the whole goal, also when a filter hides some of its weeks. A row shows only its dates; just the rest week and this week ("Week 3, this week") are named, so that they stand out. A row opens the details: first and last day, position ("Week 3 of …"), days until or since, and a link to its month. Past weeks are hidden until asked for under "Filter", unless everything on the list has passed. The 2026 list ends with an offer to plan 2027.

**Filters.** One button opens all of them, also on wide screens: work/rest, single cycle, and past weeks in the agenda. In the month other weeks lose their band and keep their place, because position has meaning there. The agenda lists only matches. If nothing matches, the view says why and offers one way out. Changing the year clears the cycle filter, because the years are independent.

**Notice.** If the saved names of a year cannot be read, a short notice on every level says that new names for that year will not be kept.

**Focus.** 3px outline in the current text color on every interactive element: 2px outside controls, inside plates and rows.

## Motion

- Motion explains a change and lasts 150–300ms. There are no entrance animations on load, with two exceptions below.
- **Introduction:** once, see the Year level.
- **Rest week:** when a level below the year opens in a rest week, the apricot spreads over the page once (900ms). It waits for no one and does not run together with the introduction.
- Changing the level grows or shrinks the opened cycle, see the Cycle level. Changing between month and agenda cross-fades the calendar only.
- `prefers-reduced-motion: reduce` removes all movement. The introduction is then skipped and the finished year is shown.

## Browser support

Baseline: Safari 16.4, Chrome 111, Firefox 128. Versions are from MDN browser compatibility data, checked on 24 December 2026.

| Feature | Native from (Chrome / Firefox / Safari) | Fallback |
| --- | --- | --- |
| OKLCH, `color-mix()`, `dvh` | Within the baseline | None needed |
| View transitions | 111 / 144 / 18 | The view changes at once |
| `:has()` | 105 / 121 / 15.4 | None needed |
| Popover | 114 / 125 / 17 | Same element, positioned with CSS; the script handles Escape and outside clicks |
| Anchor positioning (`position-area`) | 129 / 147 / 26 | Phones: a sheet at the bottom, always. Desktop: a centered card |
| `@starting-style` | 117 / 129 / 17.5 | Opens without a transition |
| Subgrid | 117 / 71 / 16 | A very long name makes only its own part of the number shorter |
| `text-wrap: balance` | 114 / 121 / 17.5 | Normal wrapping |

CSS nesting is not used, because it is newer than the baseline.

## Code

- `app/styles/tokens.css` holds the tokens and gives the two fonts to Tailwind; `base.css` the element defaults; `shell.css` the frame of the page; `controls.css` the switches, links and the field for a goal; `plan.css`, `cycle.css` and `days.css` hold one level each, `month.css` and `agenda.css` the two forms of the last; `parts.css` holds popovers and the explanation. Calendar parts use named classes, because state, theme and container queries meet there. Tailwind utilities are for one-off layout.
- Saved data keeps its keys and formats: `cycle-names-<year>`, `preferred-locale`, `hasSeenCycleNamingHint`, `preferred-theme` (`light` or `dark`, stored only after someone picks one). The introduction uses the key `hasSeenIntro`. The place of the visitor is only in the address, not in storage.
- The calendar sets `data-week` on `<html>` and gives the browser bar on phones (`theme-color`) the color of the paper.
- An inline script in the document head sets the theme and language before the first paint.
- Dates come only from `lib/calendar/cycle-logic.ts`. The interface never calculates cycles itself.
