---
paths:
  - "lib/storage.ts"
  - "lib/preferences.ts"
  - "lib/calendar/cycle-names.ts"
  - "lib/context/**"
---

# Stored data in live browsers

| Key | Value |
| --- | --- |
| `preferred-locale` | `en` or `tr` |
| `preferred-theme` | `dark` or `light` |
| `hasSeenIntro`, `hasSeenCycleNamingHint` | `true`; from earlier versions, no longer read or written |
| `cycle-names-<year>` | JSON object, cycle number to name: `{"1":"Kickoff"}` |

- Do not rename a key or change a format without reading the old one.
- Reading never writes. An unreadable stored value is never overwritten.
- Removing a name removes its key. The other names stay as they are.
- Storage can be blocked or full; go through `lib/storage.ts`.
- `BOOT_SCRIPT` in `lib/preferences.ts` repeats the locale and theme defaults. Change both together.
