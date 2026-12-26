# Design: the year from far to near

The decisions behind the interface. How to run and build the app is in [README.md](./README.md). Read this before changing anything visual. If the code and this file disagree, one of them is a bug.

## The idea

A whole year is overwhelming; eight short cycles are not. The page works like a zoom, from far to near:

1. **Year.** One shape, divided into its cycles. "This is your plan for 2027."
2. **Cycle.** One of these parts, divided into its weeks.
3. **Days.** Month and agenda, for people who need a date.

Each level shows only what belongs to it. A detail that is not needed to understand a level lives one level deeper.

## Decisions, 24 December 2026

**Three levels instead of three equal views.** The earlier first screen showed the whole calendar at once: 53 weeks, 12 months, filters and a view switch. It was correct and felt cramped. The first screen now answers one question: does a newcomer see a year in 8 named, dated parts before anything else?

**Two years.** The calendar offers 2026 and 2027 (`lib/calendar/years.ts`). It opens on the current year, or on the nearest one outside that range. Each year is independent: cycles belong only to their own year, and no text presents a rest week of one year as part of another. Stored names of other years are never touched.

**Palette: indigo and apricot,** ranked by readability, work/rest with color blindness, long use and distinctiveness.

- *Division comes from space, not hue.* Grouping by space makes items count as one unit; color similarity does not ([study](https://journals.sagepub.com/doi/full/10.1177/0956797618822798)). Seven category colors is a [common maximum](https://data.europa.eu/apps/data-visualisation-guide/colour-for-categories); we have eight cycles. So all cycles share one hue.
- *Blue against warm survives red-green color blindness,* the [most common kind](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness).
- *Rest color stays in small shapes on the first screen.* Saturated, bright color [raises arousal](https://pubmed.ncbi.nlm.nih.gov/28612080/) in short lab tests. That large areas tire people over time is our judgment.
- *No claim that a color creates focus or rest.* The [theory is young](https://pmc.ncbi.nlm.nih.gov/articles/PMC4383146/) and the best-known effect [did not hold up](https://link.springer.com/article/10.3758/s13423-020-01772-1).
- *Color is never the only signal,* as [WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) asks. Rest is also last, round and named in words.

Rejected palettes: **yellow** (reads as a warning, brown in the dark theme); **plum and sea** (work and rest merge for red-green color blindness); **pine and apricot** (brown in the dark theme); **navy and sky** (weakest difference); **a hue per cycle**. Rejected first screens: **all weeks at once** (see above); **a staged welcome** (three clicks before the calendar).

These are design judgments. They have not been tested with people.

## Principles

1. **One shape, cut into parts.** Only the outer corners of the whole are round. Inner corners are square and the cuts are thin, so parts read as one year and not as separate cards.
2. **Work is square, rest is round.** Shape and position carry the meaning; color and words repeat it.
3. **One place in ink.** Where you are today has the only ink outline or ink fill, and it is also named in words.
4. **The plan is the largest text.** Goals are set larger than dates, dates larger than controls.
5. **In a rest week the page changes color.** The apricot spreads over the whole page. Besides the introduction, this is the only theatrical moment.
6. **Full sentences.** Every label is a complete pattern per language. Never join translated fragments, and never attach a Turkish suffix to a name or a number that can change. Turkish addresses the reader as "sen".
7. **Nothing is cut off.** Names wrap. There are no ellipses. On phones scrolling is better than squeezing.

## Color

OKLCH tokens in `app/styles/tokens.css`, switched by two attributes on `<html>`: `data-theme` (`dark` by default, or `light`) and `data-week` (`rest` only during a rest week). Components use roles, never raw values.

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

## Type

| Face | Role |
| --- | --- |
| **Hepta Slab** (variable 1–900) | Titles, cycle numbers, goals, and the dates of weeks and days |
| **Hanken Grotesk** (variable) | Everything else |

Both are self-hosted through `next/font` with the `latin` and `latin-ext` subsets, which cover Turkish. `<html lang>` follows the chosen language, so CSS and screen readers treat i/İ and ı/I correctly. No text is set in capitals.

| Step | Size | Use |
| --- | --- | --- |
| Title | 2.25–5.25rem, weight 600; 1.25–3.75rem above month and agenda | Year and Days level, the `h1` |
| Goal | 1.1875–2.25rem, weight 600, up to 3.5rem on the cycle level; one step smaller above 36 characters | Every level; the largest text in its cycle |
| Cycle number | 1.25–1.75rem, weight 400 on the year level; light, with the word ("Cycle 5"), as the `h1` above the goal of the cycle level | Year and Cycle level |
| Lead | 1–1.5rem | The lines under the title |
| Body | 1rem | Also controls and labels of weeks |
| Small | .875–.9375rem | Notes and marks such as "You are here" |

## Space and shape

- 4px base. Page gutter 1rem on phones, 1.5rem from 48rem, then `clamp(2.5rem, 4.5vw, 6rem)` from 64rem. Everything on a page shares its left and right edge.
- Separate groups stand at least 24px apart, 16px on phones. Text stays at least 12px from the edge of the shape it stands in. A page rather scrolls than squeezes.
- Dates, goals, sentences and buttons are at least 16px, labels and notes at least 14px. Running text stays under 70 characters per line.
- Everything is said once per screen. What is needed only sometimes stands one level deeper: in the details of a week, behind "Filter", or at the end of the page.
- Cuts are 6px on phones and 8px from 40rem. The outer corners are 1.5rem and 2rem.
- Controls are pills. Notices have a radius of 8px.
- No shadows except under popovers. No gradients.
- Touch targets are at least 44 × 44px on phones and 40px high with a mouse.

## Time and goals

The question behind every view is how much time goes to which goal. So a goal never stands alone: its dates are next to it, the cycle says its length in calendar days, and a month says how it is shared.

- Counts are calendar days, split into work and rest. They come from `lib/calendar/weeks.ts`; the goals of a month always add up to the whole month.
- The name of a goal is edited the same way in every view (`GoalField.tsx`). A cycle without a goal shows its number and "Write a goal" in the place of the name. Once it is over it says "No goal", so that only cycles that can still be planned ask for one; the field stays open.
- An empty goal is an open field on a thin line, a line to write on (`--ink-2` at 75%, at least 3:1). A named goal is one button: the name with a small pencil after its last word, visible without hovering. A line under names was tried first, but it can also be read as a divider. The button is called "Edit the goal of cycle 3: …" and is only as wide as the name, at least 44px high, so that the free part of a plate opens the cycle.

## Year level

Order: title, one inviting line, the key of the bars, the year switch, the year, the status, and two quiet links to the days and the introduction. In a running year that already has a goal, the status takes the place of the invitation: someone who comes back first needs to know where they are and what comes next. This is decided on arrival, so nothing moves while the first goal is being written.

**From 64rem** the year is 4 × 2 and fills the rest of the window, so that it fits without scrolling at 1440 × 900 and 1920 × 1080. **From 40rem** it is 2 × 4. **On phones** it is one column.

**Plate.** Number, goal, date range and bar. Nothing else: no length, because seven of eight cycles have the same and the bar shows the one that differs, and no week cells, day numbers, legend or filters. The whole plate opens the cycle; the goal is a field on top of it.

**Goal.** An empty goal is a text field that is always open; a named one opens in its place with the name selected, so there is no dialog. Enter saves. After a first name it moves on to the next cycle without one, after a changed name it returns to the button. Leaving the field saves, Escape cancels, and an empty field changes nothing. The goal is stored as the name of the cycle.

**Bar.** A long square part for work and a short round part for rest, in the proportion of their weeks. It is a hint and hidden from screen readers. The key under the title says once what the two colors mean.

**The closing cycle.** The calendar calculation cuts the last cycle off at 31 December, before its rest week. Its bar is as short as its days, and the free place says "Closes the year". It is never shown as an error or as missing something.

**Today.** The current cycle has an ink outline, the words "You are here", and a bar filled up to today. While the year is running, finished cycles have a lighter plate and `--ink-2` text; their bar is full in a quiet ink, and on phones it is left out, so that the current cycle comes sooner. In a year that is over or has not begun, all cycles look the same.

**Status.** Two short lines, only about the displayed year: today and the next rest week. The words about today open the current cycle. They name its number and not its goal, because the goal stands in the plate that says "You are here". If no rest week is left in 2026, it says so and offers to plan 2027. Before the year starts it counts the days.

**Introduction.** On the first visit the year appears as one shape, parts into its cycles, and settles: three steps, 1.65 seconds. The page is complete and usable from the start; only `translate` and opacity change. "Skip", Escape or a press on the year ends it. It is stored as seen when it starts (`hasSeenIntro`). Anyone with stored names, theme, language or the old naming hint never sees it unasked. A link under the year replays it. If the browser cannot store that it was seen, it does not play.

## Cycle level

The product name, the language and the theme lead only the year. On the levels below they would stand between the visitor and the content, so language and theme wait at the end of the page, below the first screen.

The parts of the year become parts of a cycle. Order: way back, name of the cycle with arrows to its neighbors, goal, dates and length, the weeks, a link to the agenda. The arrows stand beside the name, as in the month, so they need no words. How many days of a month the goal gets is said in that month.

**Weeks.** From 64rem the weeks stand side by side, like the bar of the year level grown large: up to six square parts, then a round one. A closing cycle keeps the width of its weeks and leaves the rest free. The dates of all weeks break at the same place. Below 64rem each week is a row. A week opens its month. Every week keeps its number: without it, a week had to be counted. From 64rem the weeks fill the rest of the window.

**Rest week.** Round on all corners, `--band`, last, and named in words.

**Today.** As on the year level: ink outline, "Week 3: this week, 4 days left", and quieter finished weeks while the cycle is running.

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
- **Rest week:** when the page opens in a rest week, the apricot spreads over the page once (900ms). It waits for no one and does not run together with the introduction.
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
| `text-wrap: balance` | 114 / 121 / 17.5 | Normal wrapping |

CSS nesting is not used, because it is newer than the baseline.

## Code

- `app/styles/tokens.css` holds the tokens and gives the two fonts to Tailwind; `base.css` the element defaults; `shell.css` the frame of the page; `plan.css`, `cycle.css` and `days.css` hold one level each, `month.css` and `agenda.css` the two forms of the last; `parts.css` holds popovers and the explanation. Calendar parts use named classes, because state, theme and container queries meet there. Tailwind utilities are for one-off layout.
- Saved data keeps its keys and formats: `cycle-names-<year>`, `preferred-locale`, `hasSeenCycleNamingHint`, `preferred-theme` (`light` or `dark`, stored only after someone picks one). The introduction uses the key `hasSeenIntro`. The place of the visitor is only in the address, not in storage.
- The calendar sets `data-week` on `<html>` and gives the browser bar on phones (`theme-color`) the color of the paper.
- An inline script in the document head sets the theme and language before the first paint.
- Dates come only from `lib/calendar/cycle-logic.ts`. The interface never calculates cycles itself.
