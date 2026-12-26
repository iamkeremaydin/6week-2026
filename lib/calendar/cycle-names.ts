/**
 * User-defined cycle names, stored per calendar year under `cycle-names-<year>`
 * as a JSON object of cycle number to name, e.g. `{"1":"Kickoff"}`.
 *
 * Reading never writes. Everything that writes needs an explicit year, so names of one year cannot end up under another.
 */

import { listStorage, readStorage, removeStorage, writeStorage } from "@/lib/storage";
import type { CycleLabels } from "./types";

const NO_NAMES: CycleLabels = {};

/** Last parsed value per year, so unchanged data keeps the same object identity between renders. */
const parsedByYear = new Map<number, { raw: string | null; names: CycleLabels | null }>();

/** Edits that could not be stored, each with the stored name it replaces. They last until the page is reloaded. */
type Edits = Record<number, { name: string | undefined; over: string | undefined }>;
const unsavedByYear = new Map<number, Edits>();

/** Last result per year of the stored names with the unsaved edits, for the same reason. */
const editedByYear = new Map<number, { stored: CycleLabels; edits: Edits; names: CycleLabels }>();

const listeners = new Set<() => void>();

export function getCycleNamesKey(year: number): string {
  return `cycle-names-${year}`;
}

/** All years with stored or unsaved names. Earlier versions of the calendar had more years than today. */
export function getNamedYears(): number[] {
  const stored = listStorage().flatMap((key) => /^cycle-names-(\d{4})$/.exec(key)?.[1] ?? []);
  return [...new Set([...stored.map(Number), ...unsavedByYear.keys()])].sort();
}

/** Parses a stored value. Returns null when it is not a JSON object. */
function parseNames(raw: string): CycleLabels | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as CycleLabels)
      : null;
  } catch {
    return null;
  }
}

/** Names in storage for a year, or null when the stored value is unreadable. */
function readStoredNames(year: number): CycleLabels | null {
  const raw = readStorage(getCycleNamesKey(year));
  const cached = parsedByYear.get(year);
  if (cached && cached.raw === raw) {
    return cached.names;
  }

  const names = raw === null ? NO_NAMES : parseNames(raw);
  if (names === null) {
    console.error(`Ignoring unreadable cycle names in ${getCycleNamesKey(year)}; the stored value is kept.`);
  }
  parsedByYear.set(year, { raw, names });
  return names;
}

/** An edit gives way to a name that was stored after it, for example in another tab. A removed name stays as undefined. */
function applyEdits(stored: CycleLabels, edits: Edits): CycleLabels {
  const names: Record<string, string | undefined> = { ...stored };
  for (const [cycleNumber, { name, over }] of Object.entries(edits)) {
    if (names[cycleNumber] === over) names[cycleNumber] = name;
  }
  return names as CycleLabels;
}

/** Current names for a year. Returns the same object until they change. */
export function getCycleNames(year: number): CycleLabels {
  const stored = readStoredNames(year) ?? NO_NAMES;
  const edits = unsavedByYear.get(year);
  if (!edits) return stored;

  const last = editedByYear.get(year);
  if (last?.stored === stored && last.edits === edits) return last.names;
  const names = applyEdits(stored, edits);
  editedByYear.set(year, { stored, edits, names });
  return names;
}

/** How many cycles have a name. Stored data can also hold other things. */
export function countNames(names: CycleLabels): number {
  return Object.values<unknown>(names).filter((name) => typeof name === "string" && name).length;
}

/** Whether someone has named a cycle of this year. A value that cannot be read counts, because it held names. */
export function hasCycleNames(year: number): boolean {
  return getCycleNamesStatus(year) === "unreadable" || Object.values(getCycleNames(year)).some(Boolean);
}

/** Stores changed names beside the others. An unreadable stored value is never overwritten: they are then kept in memory only. */
function saveNames(year: number, changed: [cycleNumber: string, name: string | undefined][]): void {
  const stored = readStoredNames(year);
  const edits: Edits = { ...unsavedByYear.get(year) };
  for (const [cycleNumber, name] of changed) {
    edits[Number(cycleNumber)] = { name, over: stored?.[Number(cycleNumber)] };
  }

  // JSON leaves out what is undefined
  if (stored !== null && writeStorage(getCycleNamesKey(year), JSON.stringify(applyEdits(stored, edits)))) {
    unsavedByYear.delete(year);
  } else {
    unsavedByYear.set(year, edits);
  }
  listeners.forEach((listener) => listener());
}

/** Saves one name in response to a user edit. An empty name removes the one that is stored. */
export function saveCycleName(year: number, cycleNumber: number, name: string): void {
  const trimmed = name.trim();
  if ((getCycleNames(year)[cycleNumber] ?? "") !== trimmed) {
    saveNames(year, [[String(cycleNumber), trimmed || undefined]]);
  }
}

/**
 * Brings back names that were removed, or brings them from the old address, except where a cycle has another one by now.
 * Returns how many cycles got a name.
 */
export function restoreCycleNames(year: number, names: CycleLabels): number {
  const current = getCycleNames(year);
  const missing = Object.entries(names).filter(([cycleNumber]) => !current[Number(cycleNumber)]);
  if (missing.length > 0) saveNames(year, missing);
  return missing.length;
}

/**
 * Removes all names of one year, stored or not, and an unreadable value as well.
 * Returns the names that were removed, or null when the browser did not let go of them.
 */
export function resetCycleNames(year: number): CycleLabels | null {
  const names = getCycleNames(year);
  removeStorage(getCycleNamesKey(year));
  if (readStorage(getCycleNamesKey(year)) !== null) return null;

  unsavedByYear.delete(year);
  listeners.forEach((listener) => listener());
  return names;
}

/** Notifies about edits made here and in other tabs. */
export function subscribeToCycleNames(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/**
 * Whether new names for a year will survive a reload.
 * "unreadable": the stored value is damaged, and stays until the year is reset. "unsaved": the browser rejected a write.
 */
export function getCycleNamesStatus(year: number): "saved" | "unreadable" | "unsaved" {
  if (readStoredNames(year) === null) {
    return "unreadable";
  }
  return unsavedByYear.has(year) ? "unsaved" : "saved";
}
