"use client";

import { useMemo, useSyncExternalStore } from "react";
import { startOfDay } from "date-fns";

const getTodayTimestamp = () => startOfDay(new Date()).getTime();

/** A prerendered page cannot know the visitor's date. */
const getServerTimestamp = () => null;

const isNameField = (target: unknown) => target instanceof HTMLTextAreaElement;

/** A new day can change the year on screen or lead to another address, so it waits until no name is being written. */
function subscribe(onChange: () => void): () => void {
  let isWaiting = false;
  const handleReturn = () => {
    if (document.visibilityState === "hidden") return;
    isWaiting = isNameField(document.activeElement);
    if (!isWaiting) onChange();
  };
  const handleFocusOut = ({ relatedTarget }: FocusEvent) => {
    // The field keeps the focus when only the window loses it
    if (!isWaiting || isNameField(relatedTarget) || isNameField(document.activeElement)) return;
    isWaiting = false;
    onChange();
  };

  window.addEventListener("focus", handleReturn);
  document.addEventListener("visibilitychange", handleReturn);
  document.addEventListener("focusout", handleFocusOut);
  return () => {
    window.removeEventListener("focus", handleReturn);
    document.removeEventListener("visibilitychange", handleReturn);
    document.removeEventListener("focusout", handleFocusOut);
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
