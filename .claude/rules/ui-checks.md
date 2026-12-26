---
paths:
  - "components/**"
  - "app/**"
---

# Changing the interface

- `DESIGN.md` records the design decisions. Read the parts that cover what you change. If the code and that file disagree, one of them is a bug.
- During iterations, check the affected screens in WebKit as well as Chromium. A crash of the agenda in WebKit once went unseen until the final matrix, because the checks before it ran in Chromium only.
- The full browser matrix, for the end of a UI change:
  - Sizes: 360×640, 390×844, 430×932, 768×1024, 1440×900, 1920×1080
  - Views: year, cycle, month, agenda
  - Themes: light, dark
  - Languages: tr, en
  - Also: a rest week, a year with no current week, long cycle names, keyboard use, the back button
  - A walk through all views in WebKit with normal motion, with fast clicks right after hovering. A release once crashed there, because the checks ran only with reduced motion.
- Prefer reading page text or measuring in script over screenshots. Take a screenshot when the question is how something looks.
- At 1440×900 and 1920×1080 the Year view fits without scrolling.
- On phones: names at least 20px, other text 16px, targets 48px, side margins 16px, content from the top quarter of the screen.
- Quick clicks on the arrows (120 ms apart) all count, with normal motion.
