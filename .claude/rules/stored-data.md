---
paths:
  - "lib/storage.ts"
  - "lib/preferences.ts"
  - "lib/calendar/cycle-names.ts"
  - "lib/address.ts"
  - "lib/transfer.ts"
  - "lib/context/**"
---

# Stored data in live browsers

| Key | Value |
| --- | --- |
| `preferred-locale` | `en` or `tr` |
| `preferred-theme` | `dark` or `light` |
| `hasSeenIntro`, `hasSeenCycleNamingHint` | `true`; from earlier versions, no longer read or written |
| `cycle-names-<year>` | JSON object, cycle number to name: `{"1":"Kickoff"}` |
| `names-imported` | `true`; only at the new address, after the names from the old one were stored |

- Do not rename a key or change a format without reading the old one.
- Reading never writes. An unreadable stored value is never overwritten. Only a reset by the user removes it.
- Removing a name removes its number from the object. The other names stay as they are.
- Resetting a year removes its `cycle-names-<year>` key and touches no other key.
- Another tab can write at any time. Read again before every write, and never replace a name that is newer than the edit.
- The old address (`6week-2026.vercel.app`) and the new one (`6week-2027.vercel.app`) have separate storage. From 1 January 2027 the old one sends its names along in the URL fragment, with the keys above. It only reads: the move writes and deletes nothing there.
- The new address fills only cycles without a name, once. Without `names-imported` a name that was removed would come back, so a reset does not touch that key.
- A page of the old version can stay open for weeks. The new address must keep reading the fragment of every version that was live.
- Storage can be blocked or full; go through `lib/storage.ts`.
- `BOOT_SCRIPT` in `lib/preferences.ts` repeats the locale and theme defaults. Change both together.
