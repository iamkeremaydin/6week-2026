/**
 * Settings that are stored in localStorage and shared by every component that reads them.
 * A choice that cannot be stored still applies until the page is reloaded.
 */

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

  return {
    key,
    isStored: () => getStored() !== null,
    get: (): T => unsaved ?? getStored() ?? getDefault(),
    set(value: T): void {
      unsaved = writeStorage(key, value) ? null : value;
      listeners.forEach((listener) => listener());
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
 */
export const BOOT_SCRIPT = `(function(){
var root=document.documentElement,read=function(key){try{return localStorage.getItem(key)}catch(e){return null}};
if(read("${themePreference.key}")==="light")root.dataset.theme="light";
var locale=read("${localePreference.key}");
root.lang=locale==="tr"||locale==="en"?locale:/^tr/i.test(navigator.language)?"tr":"en";
})()`;
