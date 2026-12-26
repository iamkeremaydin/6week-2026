/**
 * Settings that are stored in localStorage and shared by every component that reads them.
 * A choice that cannot be stored still applies until the page is reloaded.
 */

import { NEW_HOST } from "@/lib/address";
import type { Locale } from "@/lib/i18n/dateFormats";
import { readStorage, writeStorage } from "@/lib/storage";

export type Theme = "dark" | "light";

function createPreference<T extends string>(key: string, values: readonly T[], getDefault: () => T) {
  const listeners = new Set<() => void>();
  let unsaved: T | null = null;

  const getStored = (): T | null => {
    const stored = readStorage(key);
    return values.find((value) => value === stored) ?? null;
  };

  const set = (value: T): void => {
    unsaved = writeStorage(key, value) ? null : value;
    listeners.forEach((listener) => listener());
  };

  return {
    key,
    isStored: () => getStored() !== null,
    get: (): T => unsaved ?? getStored() ?? getDefault(),
    set,
    /** Takes the choice made at the old address, unless there is one here. */
    receive(sent: string | null): void {
      const value = values.find((option) => option === sent);
      if (value && getStored() === null) set(value);
    },
    /** Notifies about changes made here and in other tabs. */
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      window.addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
  };
}

/** Turkish browsers start in Turkish, all others in English. */
export const localePreference = createPreference<Locale>("preferred-locale", ["en", "tr"], () =>
  navigator.language.toLowerCase().startsWith("tr") ? "tr" : "en"
);

export const themePreference = createPreference<Theme>("preferred-theme", ["dark", "light"], () => "dark");

/**
 * Runs in the document head before the first paint, so nobody sees the wrong theme.
 * It repeats the defaults above, because no module has loaded at that point.
 * Someone who comes from the old address brings the theme and language along in the fragment.
 */
export const BOOT_SCRIPT = `(function(){
var root=document.documentElement,sent=new URLSearchParams(location.hostname==="${NEW_HOST}"?location.hash.slice(1):""),read=function(key){var kept;try{kept=localStorage.getItem(key)}catch(e){}return kept||sent.get(key)};
if(read("${themePreference.key}")==="light")root.dataset.theme="light";
var locale=read("${localePreference.key}");
root.lang=locale==="tr"||locale==="en"?locale:/^tr/i.test(navigator.language)?"tr":"en";
})()`;
