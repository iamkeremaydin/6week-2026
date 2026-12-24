/**
 * localStorage access that never throws.
 * Browsers can block storage (privacy settings) or reject writes (quota), and the app must keep working.
 */

/** Returns the stored string, or null when the key is absent or storage is unavailable. */
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Returns whether the value was stored. */
export function writeStorage(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
