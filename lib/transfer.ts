/**
 * Takes the names from the old address to the new one, in the fragment of the URL. Browsers do not send that part to a server.
 * The old address only reads its data. The new one takes the fragment as untrusted: anyone can write such a link.
 */

import { getEdition, isNewAddress, NEW_HOST } from "@/lib/address";
import { getCycleNames, getCycleNamesKey, getCycleNamesStatus, getNamedYears, restoreCycleNames } from "@/lib/calendar/cycle-names";
import { formatPlace, parsePlace } from "@/lib/calendar/place";
import type { CycleLabels } from "@/lib/calendar/types";
import { localePreference, themePreference } from "@/lib/preferences";
import { readStorage, writeStorage } from "@/lib/storage";

const YEAR = 2027;
/** Set at the new address after the import, so that names removed later do not come back. */
const IMPORTED_KEY = "names-imported";

const CYCLES_PER_YEAR = 8;
/** Earlier versions had no limit, so this is more than the field takes today. */
const MAX_NAME_LENGTH = 500;
const MAX_FRAGMENT_LENGTH = 100_000;

/** Only names of cycles that exist, in one line and of a sensible length. */
function pickNames(value: unknown): CycleLabels {
  const names: CycleLabels = {};
  if (typeof value !== "object" || value === null || Array.isArray(value)) return names;
  for (let cycleNumber = 1; cycleNumber <= CYCLES_PER_YEAR; cycleNumber++) {
    const name: unknown = Object.hasOwn(value, cycleNumber) && (value as CycleLabels)[cycleNumber];
    if (typeof name !== "string" || name.length > MAX_NAME_LENGTH) continue;
    const line = name.replace(/\s+/g, " ").trim();
    if (line) names[cycleNumber] = line;
  }
  return names;
}

function parseNames(value: string | null): CycleLabels {
  try {
    return pickNames(JSON.parse(value ?? "null"));
  } catch {
    return {};
  }
}

/** The new address at the same place, with the names of all years, also those that could not be stored, language and theme. */
export function getTransferUrl(): string {
  const sent = new URLSearchParams();
  for (const year of getNamedYears()) {
    const names = pickNames(getCycleNames(year));
    if (Object.keys(names).length > 0) sent.set(getCycleNamesKey(year), JSON.stringify(names));
  }
  for (const { key, get } of [localePreference, themePreference]) sent.set(key, get());

  const { year = YEAR, ...place } = parsePlace(window.location.search);
  return `https://${NEW_HOST}/${year === YEAR && getEdition() === "both" ? formatPlace(place) : ""}#${sent}`;
}

let broughtOver = 0;

/** How many names came along when the page was opened. Says so once. */
export function takeBroughtOver(): number {
  const count = broughtOver;
  broughtOver = 0;
  return count;
}

/**
 * Runs before the page renders. Fills cycles of 2027 without a name, once, and takes the fragment out of the address.
 * Names of other years are left out, because the new address does not show them.
 */
export function receiveNames(): void {
  const { hash, pathname, search } = window.location;
  if (!isNewAddress() || !hash) return;
  window.history.replaceState(window.history.state, "", pathname + search);
  if (hash.length > MAX_FRAGMENT_LENGTH) return;

  const sent = new URLSearchParams(hash.slice(1));
  localePreference.receive(sent.get(localePreference.key));
  themePreference.receive(sent.get(themePreference.key));

  const names = parseNames(sent.get(getCycleNamesKey(YEAR)));
  if (Object.keys(names).length === 0 || readStorage(IMPORTED_KEY) !== null) return;
  const added = restoreCycleNames(YEAR, names);
  // Names that could not be stored are shown until the page closes, and can come again
  if (getCycleNamesStatus(YEAR) === "saved") {
    writeStorage(IMPORTED_KEY, "true");
    broughtOver = added;
  }
}
