# Design: Yedinci sütun (the seventh column)

The decisions behind the interface. Read this before changing anything visual. If the code and this file disagree, one of them is a bug.

## The idea

A cycle is six work weeks and one rest week, so the year is a page with seven columns. **The seventh column is always rest.** It is one unbroken field of sun yellow that runs down the right edge of the page. Everything else is ink on paper.

People should know within seconds where they are in the year, whether this is a work or a rest week, and when the next rest week starts. The sentence at the top answers all three in words; the page answers them again in shape and position.

## Principles

1. **Work is square, rest is round.** Shape and position carry the meaning. Color only repeats it.
2. **Weight builds, then lifts.** Work weeks are set from weight 300 to 800 as the cycle goes on; the rest week drops back to 400. The headline uses the weight of the current week.
3. **The present is bigger.** The current cycle is about twice as tall as the others. Nothing else competes with it.
4. **In a rest week the column becomes the page.** The yellow spreads over the whole page. This is the one theatrical moment; everything else stays quiet.
5. **Full sentences.** Every label is a complete pattern per language. Never join translated fragments, and never attach a Turkish suffix to a name or a number that can change.
6. **Nothing is cut off.** Names wrap. There are no ellipses.

## Color

OKLCH tokens in `app/styles/tokens.css`, switched by two attributes on `<html>`: `data-theme` (`dark` by default, or `light`) and `data-week` (`rest` only during a rest week). Components use roles, never raw values.

| Role | Used for | Light | Dark | Light, rest week | Dark, rest week |
| --- | --- | --- | --- | --- | --- |
| `--paper` | Page | `.985 .004 255` | `.195 .035 266` | `.915 .125 96` | `.32 .068 77` |
| `--ink` | Text, the current week, selected controls | `.25 .06 264` | `.945 .012 260` | `.25 .06 264` | `.945 .03 92` |
| `--ink-2` | Secondary text | `.45 .045 262` | `.76 .03 262` | `.38 .05 262` | `.82 .045 90` |
| `--line` | Outlines of future weeks and controls | `.62 .035 260` | `.55 .04 264` | `.55 .06 90` | `.63 .075 78` |
| `--past` | Fill of past work weeks | `.895 .03 262` | `.315 .045 265` | `.965 .055 98` | `.395 .06 77` |
| `--field` | Control background | `.945 .01 260` | `.265 .04 265` | `.875 .115 95` | `.38 .07 77` |
| `--sun` | The seventh column, rest bands | `.875 .165 93` | `.41 .087 78` | `.83 .16 90` | `.43 .092 78` |
| `--sun-deep` | Fill of past rest weeks | `.79 .155 86` | `.51 .106 77` | `.78 .155 86` | `.52 .108 77` |
| `--on-sun` | Text and outlines on the column | `.27 .055 80` | `.95 .045 90` | `.27 .055 80` | `.95 .04 92` |

- Dark mode never shows bright yellow areas. The column and the rest-week page use a deep amber with warm, light text. The hue moves from 93 towards 77, because dark yellow at the original hue looks olive.
- Text pairs meet 4.5:1. `--line` meets 3:1 on `--paper`. `--past` is a fill only: a past week is also known by its position before the solid current week, and its label says so.

## Type

| Face | Role |
| --- | --- |
| **Hepta Slab** (variable 1–900) | The sentence, year, month names, cycle names and all dates |
| **Hanken Grotesk** (variable) | Everything else |

Both are self-hosted through `next/font` with the `latin` and `latin-ext` subsets, which cover Turkish. `<html lang>` follows the chosen language, so CSS and screen readers treat i/İ and ı/I correctly. No text is set in capitals.

| Step | Size | Use |
| --- | --- | --- |
| Sentence | As wide as its column, up to 5.5rem; line height 1.08 | One per page, the `h1` |
| Title | `clamp(1.75rem, …, 3rem)` | Month name, section headings |
| Date, current cycle | 1.5–2.25rem | |
| Date | 1.0625–1.5rem | |
| Body | 1rem | |
| Label | .875–.9375rem | Controls, week labels |
| Smallest | .75rem (12px) | Month abbreviations inside week cells, nothing else |

The sentence is sized by its container (`cqi` units) and the width of the widest wording at the heaviest weight (`--ems`, one value per language). Each of its two parts therefore fits on one line at every width and in every week. **When its wording changes, measure `--ems` again.**

Week weights: 300, 400, 500, 600, 700, 800, then 400 for rest (`--week-weight`, set from `data-week-number`).

## Space and shape

- 4px base. Page gutter 1rem on phones, 1.5rem from 48rem, 2.5rem from 64rem.
- Work weeks: radius 2px. Neighbors in the same state join into one bar. Rest weeks: full circles; in rows (month, agenda) a pill on a full-width yellow band. Controls: radius 8px.
- No shadows except under popovers. No gradients.
- Touch targets are at least 44 × 44px on phones and 40px high with a mouse.

## Layout

**From 48rem.** Three areas share one grid: a label column, the calendar, and the seventh column. The column starts at the top of the page and carries the next rest date beside the sentence. In the year view it continues through every row to the bottom; in the month and agenda views it ends at the controls, because their rows have seven days instead of seven weeks. From 80rem the filters stand in the toolbar; below that they open from a button, so the controls always fit on one row. At 1440 × 900 the whole year fits without scrolling; row heights follow the viewport height.

**Phone.** Top bar, sentence, a yellow strip with the next rest week, one row of controls, then the calendar. The view switch is a fixed bar at the bottom.

**The past folds away (phones only).** Past cycles collapse into a miniature of small squares and dots, one line per cycle. The current week is on the first screen together with the sentence, without scrolling the page for people. One tap opens the past. Nothing folds in a year that has no current week.

## Components

**Sentence.** Always about today, whichever year is on screen. Work week: this is a work week, days until rest. Rest week: this is a rest week, days until work. Below it: the week and cycle, and the dates of the next rest week, also when that is in the following year.

**Year view.** One row per cycle, seven weeks per row. Past = filled, current = solid ink with seven day marks, future = outlined. The last cycle of a year is cut off by the calendar calculation; its free place points to the first rest week of the next year with a dashed circle. A month is named where it changes. Twelve month buttons under the rows open that month and mark its weeks while they are hovered or focused. Each cycle is one stop for the Tab key; the arrow keys, Home and End move between weeks. The number of columns follows the `workWeeks` prop.

**Week popover.** Opens from any week in the year view. Shows full dates, position in the cycle and a link to the month.

**Month view.** One row per week: a rectangle for work, a pill on a yellow band for rest. The cycle is named once, at its first week in the month. The arrows are labeled with the month they lead to and continue into the next year.

**Agenda.** Weeks as a list, grouped by cycle. Each row is a button that opens the details. Past weeks are hidden until asked for.

**Filters.** Work/rest and single cycle, applied in all views. In the year and month views other weeks step back (no fill, no outline, lighter text, not clickable) and keep their place, because position has meaning there. The agenda lists only matches. If nothing matches, the view says why and offers one way out. The work/rest switch is also the legend.

**Cycle names.** The name is the button. Enter or leaving the field saves, Escape cancels, an empty field changes nothing. Names are shown in full everywhere.

**Notice.** If the saved names of a year cannot be read, a short notice says that new names for that year will not be kept.

**Focus.** 3px outline in the current text color, offset by 2px, on every interactive element.

## Motion

- Motion explains a change and lasts 150–300ms. There are no entrance animations on load, with one exception below.
- **Rest week:** when the page opens in a rest week, the yellow spreads from the seventh column over the page once (900ms).
- Changing the view cross-fades the calendar only. The sentence and controls do not move.
- `prefers-reduced-motion: reduce` removes all movement.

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
- Saved data keeps its keys and formats: `cycle-names-<year>`, `preferred-locale`, `hasSeenCycleNamingHint`. The theme uses the new key `preferred-theme` (`light` or `dark`) and is stored only after someone picks one.
- The calendar sets `data-week` on `<html>` and gives the browser bar on phones (`theme-color`) the color of the paper.
- An inline script in the document head sets the theme and language before the first paint.
- Dates come only from `lib/calendar/cycle-logic.ts`. The interface never calculates cycles itself.
