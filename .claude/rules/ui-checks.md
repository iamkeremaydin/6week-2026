---
paths:
  - "components/**"
  - "app/**"
---

# Changing the interface

- `DESIGN.md` records the design decisions. Read the parts that cover what you change. If the code and that file disagree, one of them is a bug.
- The full browser matrix, for the end of a UI change:
  - Sizes: 360×640, 768×1024, 1440×900
  - Views: year (timeline), month, agenda
  - Themes: light, dark
  - Languages: tr, en
  - Also: a rest week, a year with no current week, long cycle names, keyboard use
- Prefer reading page text or measuring in script over screenshots. Take a screenshot when the question is how something looks.
- If the wording of the top sentence changes, `--ems` must be measured again.
