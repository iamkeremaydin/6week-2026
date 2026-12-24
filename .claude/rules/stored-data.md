---
paths:
  - "lib/storage.ts"
  - "lib/preferences.ts"
  - "lib/calendar/cycle-names.ts"
  - "lib/context/**"
  - "hooks/useIntro.ts"
---

# Stored data in live browsers

| Key | Value |
| --- | --- |
| `preferred-locale` | `en` or `tr` |
| `preferred-theme` | `dark` or `light` |
| `hasSeenIntro` | `true` |
| `hasSeenCycleNamingHint` | `true`; no longer written, but marks a returning visitor |
| `cycle-names-<year>` | JSON object, cycle number to name: `{"1":"Kickoff"}` |

- Do not rename a key or change a format without reading the old one.
- Reading never writes. An unreadable stored value is never overwritten.
- Storage can be blocked or full; go through `lib/storage.ts`.
- `BOOT_SCRIPT` in `lib/preferences.ts` repeats the locale and theme defaults. Change both together.
