"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import { getEdition } from "@/lib/address";
import { formatPlace, parsePlace, type Place } from "@/lib/calendar/place";
import { prefersReducedMotion } from "@/lib/motion";

/** Where the visitor last asked to go. The page can still be on its way there. */
const getLatest = () => parsePlace(window.location.search);

/** The archive stays the archive, also after a reload. */
const getUrl = (place: Place) => {
  const search = formatPlace(place);
  return window.location.pathname + (getEdition() === "archive" ? `?archive=1${search.replace("?", "&")}` : search);
};

/** A name that is being written is saved when its field loses the focus. This is for when the field or the page is about to go. */
const saveWriting = () => {
  if (document.activeElement instanceof HTMLTextAreaElement) document.activeElement.blur();
};

/** Changes the view with its animation. Who asked for less movement sees none, so their browser need not prepare it. */
const animate = (change: () => void) => (prefersReducedMotion() ? change() : startTransition(change));

/**
 * The visitor's place in the calendar, in step with the address.
 * Only for components that render in the browser.
 */
export function usePlace() {
  const [place, setPlace] = useState(getLatest);

  // The same place keeps its identity, so that an animation in progress is not started again
  const show = useCallback(
    (next: Place) => setPlace((current) => (formatPlace(current) === formatPlace(next) ? current : next)),
    []
  );

  useEffect(() => {
    const handlePopState = () => {
      saveWriting();
      animate(() => show(getLatest()));
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("pagehide", saveWriting);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("pagehide", saveWriting);
    };
  }, [show]);

  /** Another view, with the animation that leads there. The back button returns. */
  const open = (next: Place) => {
    window.history.pushState(null, "", getUrl(next));
    animate(() => show(next));
  };

  /**
   * Another place in the same view. It takes the entry of this one, so that the back button leads to the previous view.
   * It shows at once: while a browser prepares an animation, it loses the next click on an arrow.
   */
  const change = (next: Place) => {
    window.history.replaceState(null, "", getUrl(next));
    show(next);
  };

  return { place, getLatest, open, change };
}
