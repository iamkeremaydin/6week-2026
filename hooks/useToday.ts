"use client";

import { useMemo, useSyncExternalStore } from "react";
import { startOfDay } from "date-fns";

const getTodayTimestamp = () => startOfDay(new Date()).getTime();

/** A prerendered page cannot know the visitor's date. */
const getServerTimestamp = () => null;

function subscribe(onChange: () => void): () => void {
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * Start of the visitor's current day in their local time zone.
 * Rechecked when the tab regains focus, so a tab left open overnight catches up.
 *
 * @returns The date, or null while prerendering and hydrating
 */
export function useToday(): Date | null {
  const timestamp = useSyncExternalStore(subscribe, getTodayTimestamp, getServerTimestamp);
  return useMemo(() => (timestamp === null ? null : new Date(timestamp)), [timestamp]);
}
