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
- Reading never writes. An unreadable stored value is never overwritten. Only a reset by the user removes it.
- Removing a name removes its number from the object. The other names stay as they are.
- Resetting a year removes its `cycle-names-<year>` key and touches no other key.
- Another tab can write at any time. Read again before every write, and never replace a name that is newer than the edit.
- Storage can be blocked or full; go through `lib/storage.ts`.
- `BOOT_SCRIPT` in `lib/preferences.ts` repeats the locale and theme defaults. Change both together.
