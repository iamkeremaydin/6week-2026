# Design: the divided year

The decisions behind the interface. Read this before changing anything visual. If the code and this file disagree, one of them is a bug.

## The idea

A whole year is overwhelming; eight short cycles are not. The page opens on the year, visibly divided into rows of six work weeks and one rest week. A first-time visitor should understand this within five seconds, without instructions.

Order of importance: the divided year, then today and the next rest week, then naming and filters.

## Decision, 24 December 2026

**Palette: indigo and apricot. First screen: the inline year, divided once by a short animation.** Ranked by: division understood in five seconds, readability, work/rest with color blindness, long use, distinctiveness.

- *Division comes from space, not hue.* Grouping by space makes items count as one unit; color similarity does not ([study](https://journals.sagepub.com/doi/full/10.1177/0956797618822798)). Seven category colors is a [common maximum](https://data.europa.eu/apps/data-visualisation-guide/colour-for-categories); we have eight cycles. So all cycles share one hue.
- *Blue against warm survives red-green color blindness,* the [most common kind](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness). In our simulation the smallest work/rest distance is 16 (light) and 46 (dark); the yellow had 17 and 21.
- *Rest color stays in small shapes.* Saturated, bright color [raises arousal](https://pubmed.ncbi.nlm.nih.gov/28612080/) in short lab tests. That large areas tire people over time is our judgment.
- *No claim that a color creates focus or rest.* The [theory is young](https://pmc.ncbi.nlm.nih.gov/articles/PMC4383146/) and the best-known effect [did not hold up](https://link.springer.com/article/10.3758/s13423-020-01772-1).
- *Square and circle stay the main signal,* as [WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) asks.
- *Inline over staged:* the finished page explains itself with no click. The three welcome steps live on as the animation. This is our judgment; it has not been tested with people.

Rejected: **yellow** (reads as a warning, brown in the dark theme, and its unbroken column tied the cycles together); **plum and sea** (work and rest merge for red-green color blindness); **pine and apricot** (brown in the dark theme); **navy and sky** (weakest difference, looks like most calendars); **a hue per cycle**; **a staged welcome** (three clicks before the calendar).

## Principles

1. **Space divides the year.** Six joined weeks and their circle form one unit; the gap between cycles is wider than any gap inside one. All cycles have the same size.
2. **Work is square, rest is round.** Shape and position carry the meaning. Color only repeats it.
3. **One solid week.** The current week is the only one in solid ink, and it is also named in words.
4. **Weight builds, then lifts.** Work weeks are set from weight 300 to 800 as the cycle goes on; the rest week drops back to 400.
5. **In a rest week the page changes color.** The apricot spreads over the whole page. Besides the introduction, this is the only theatrical moment.
6. **Full sentences.** Every label is a complete pattern per language. Never join translated fragments, and never attach a Turkish suffix to a name or a number that can change.
7. **Nothing is cut off.** Names wrap. There are no ellipses.

## Color

OKLCH tokens in `app/styles/tokens.css`, switched by two attributes on `<html>`: `data-theme` (`dark` by default, or `light`) and `data-week` (`rest` only during a rest week). Components use roles, never raw values.

| Role | Used for | Light | Dark | Light, rest week | Dark, rest week |
| --- | --- | --- | --- | --- | --- |
| `--paper` | Page | `.985 .004 270` | `.2 .035 270` | `.935 .045 72` | `.29 .045 45` |
| `--ink` | Text, the current week, selected controls | `.27 .085 270` | `.945 .012 270` | `.27 .085 270` | `.95 .02 75` |
| `--ink-2` | Secondary text | `.46 .055 270` | `.77 .03 270` | `.4 .06 270` | `.82 .035 68` |
| `--line` | Outlines of future weeks and controls; past weeks without text | `.62 .045 270` | `.57 .045 270` | `.55 .07 275` | `.65 .05 280` |
| `--past` | Fill of past work weeks | `.885 .045 270` | `.335 .055 270` | `.975 .016 72` | `.39 .045 45` |
| `--field` | Control background | `.945 .012 270` | `.27 .042 270` | `.89 .06 70` | `.36 .048 45` |
| `--rest` | Fill of past rest weeks | `.82 .13 64` | `.81 .095 65` | `.8 .13 62` | `.81 .095 65` |
| `--on-rest` | Text on `--rest` | `.3 .06 45` | `.26 .05 50` | `.3 .06 45` | `.26 .05 50` |
| `--rest-line` | Outline of rest weeks; rest shapes without text | `.6 .13 55` | `.81 .095 65` | `.55 .12 52` | `.81 .095 65` |
| `--band` | Fill of coming rest weeks; rest rows in month and agenda | `.945 .04 75` | `.33 .045 50` | `.89 .07 70` | `.42 .06 48` |
| `--on-band` | Text on `--band` | `.3 .06 45` | `.95 .025 75` | `.3 .06 45` | `.95 .025 75` |

- Text pairs meet 4.5:1. `--line` and `--rest-line` meet 3:1 on `--paper`, so shapes without text can rely on them. `--past` is a fill only and always carries a date.
- In a rest week `--line` stays indigo, so that work and rest shapes keep their two colors. The dark page is then a deep brown; that is the price of a dark warm color and lasts one week at a time.
- In the dark theme rest weeks are light shapes with dark text. Large areas use the quiet `--band`.

## Type

| Face | Role |
| --- | --- |
| **Hepta Slab** (variable 1–900) | The headline, year, month names, cycle names and all dates |
| **Hanken Grotesk** (variable) | Everything else |

Both are self-hosted through `next/font` with the `latin` and `latin-ext` subsets, which cover Turkish. `<html lang>` follows the chosen language, so CSS and screen readers treat i/İ and ı/I correctly. No text is set in capitals.

| Step | Size | Use |
| --- | --- | --- |
| Headline | As wide as its column, up to 3.5rem; line height 1.12 | One per page, the `h1`; its second sentence is smaller |
| Title | `clamp(1.75rem, …, 3rem)` | Month name, section headings |
| Date | 1.0625–1.5rem | |
| Body | 1rem | |
| Label | .875–.9375rem | Controls, week labels |
| Smallest | .75rem (12px) | Month abbreviations inside week cells, nothing else |

The headline is sized by its container (`cqi` units) and the width of its wording (`--ems`, one value per language). Each of its two sentences therefore fits on one line at every width. **When its wording changes, measure `--ems` again.**

Week weights: 300, 400, 500, 600, 700, 800, then 400 for rest (`--week-weight`, set from `data-week-number`).

## Space and shape

- 4px base. Page gutter 1rem on phones, 1.5rem from 48rem, 2.5rem from 64rem.
- Work weeks: radius 2px. Neighbors in the same state join into one bar. Rest weeks: full circles; in rows (month, agenda) a pill on a full-width band. Controls: radius 8px.
- No shadows except under popovers. No gradients.
- Touch targets are at least 44 × 44px on phones and 40px high with a mouse.

## Layout

Every size has the same order: top bar, headline, today and the next rest week, one quiet row of controls, the year.

**From 48rem.** Label, six work weeks and the rest circle share one grid. The rest weeks line up as a seventh column, but nothing joins them. From 80rem the filters stand in the toolbar; below that they open from a button. The whole year fits without scrolling at 768 × 1024 and 1440 × 900; row heights follow the viewport height.

**Phone.** The year is an overview without dates: one row of six squares and a circle per cycle. The page never scrolls by itself. The whole year fits at 360 × 640. Tapping a cycle opens its weeks and its name below the row, one cycle at a time. The view switch is a fixed bar at the bottom.

## Components

**Headline.** The promise, with the number of cycles of the displayed year and the lengths of work and rest. It is the same on every visit.

**Today.** Always about today, whichever year is on screen. Work week: days until rest with its dates, then today's place in the cycle. Rest week: today's place, days until work, then the next rest week. Dates name the year when it is not this one.

**Introduction.** On the first visit the year appears as one block, parts into cycles, and the rest weeks split off: three steps, 2.6 seconds, then the calendar. The page is complete and usable from the start; only shapes and colors move. "Skip", Escape or a press on the calendar ends it at once. It is stored as seen when it starts (`hasSeenIntro`). Anyone with stored names, theme, language or the naming hint is a returning visitor and never sees it unasked. "Nasıl işliyor?" replays it. If the browser cannot store that it was seen, it does not play.

**Year view.** One row per cycle, seven weeks per row. Past = filled, current = solid ink with the word "today" and seven day marks, future = outlined. The last cycle of a year is cut off by the calendar calculation; its free place points to the first rest week of the next year with a dashed circle. A month is named where it changes. Twelve month buttons under the rows open that month and mark its weeks while they are hovered or focused. Each cycle is one stop for the Tab key; the arrow keys, Home and End move between weeks. The number of columns follows the `workWeeks` prop.

**Week popover.** Opens from any week in the year view. Shows full dates, position in the cycle and a link to the month.

**Month view.** One row per week: a rectangle for work, a pill on an apricot band for rest. The cycle is named once, at its first week in the month. The arrows are labeled with the month they lead to and continue into the next year.

**Agenda.** Weeks as a list, grouped by cycle. Each row is a button that opens the details. Past weeks are hidden until asked for.

**Filters.** Work/rest and single cycle, applied in all views. In the year and month views other weeks step back (no fill, no outline, lighter text, not clickable) and keep their place, because position has meaning there. The agenda lists only matches. If nothing matches, the view says why and offers one way out. The work/rest switch is also the legend.

**Cycle names.** The name is the button. Enter or leaving the field saves, Escape cancels, an empty field changes nothing. Names are shown in full everywhere.

**Notice.** If the saved names of a year cannot be read, a short notice says that new names for that year will not be kept.

**Focus.** 3px outline in the current text color, offset by 2px, on every interactive element.

## Motion

- Motion explains a change and lasts 150–300ms. There are no entrance animations on load, with two exceptions below.
- **Introduction:** once, see above. It moves only `transform` and colors, plus the shape of the rest weeks.
- **Rest week:** when the page opens in a rest week, the apricot spreads over the page once (900ms). It waits for no one and does not run together with the introduction.
- Changing the view cross-fades the calendar only. The headline and controls do not move.
- `prefers-reduced-motion: reduce` removes all movement. The introduction is then skipped and the finished year is shown.

## Browser support

Baseline: Safari 16.4, Chrome 111, Firefox 128. Versions are from MDN browser compatibility data, checked on 24 December 2026.

| Feature | Native from (Chrome / Firefox / Safari) | Fallback |
| --- | --- | --- |
| OKLCH, container queries, `dvh`, `:has()` | Within the baseline | None needed |
| View transitions | 111 / 144 / 18 | The view changes at once |
| Popover | 114 / 125 / 17 | Same element, positioned with CSS; the script handles Escape and outside clicks |
| Anchor positioning (`position-area`) | 129 / 147 / 26 | Phones: a sheet at the bottom, always. Desktop: a centered card |
| `@starting-style` | 117 / 129 / 17.5 | Opens without a transition |
| `text-wrap: balance` | 114 / 121 / 17.5 | Normal wrapping |

CSS nesting is not used, because it is newer than the baseline.

## Code

- `app/styles/tokens.css` holds the tokens and maps them into Tailwind's `@theme`; `base.css` the element defaults; the other files hold one area each. Calendar parts use named classes, because state, theme and container queries meet there. Tailwind utilities are for one-off layout.
- Saved data keeps its keys and formats: `cycle-names-<year>`, `preferred-locale`, `hasSeenCycleNamingHint`, `preferred-theme` (`light` or `dark`, stored only after someone picks one). The introduction uses the new key `hasSeenIntro`.
- The calendar sets `data-week` on `<html>` and gives the browser bar on phones (`theme-color`) the color of the paper.
- An inline script in the document head sets the theme and language before the first paint.
- Dates come only from `lib/calendar/cycle-logic.ts`. The interface never calculates cycles itself.
