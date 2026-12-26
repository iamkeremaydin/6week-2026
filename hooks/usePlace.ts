"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import { formatPlace, parsePlace, type Place } from "@/lib/calendar/place";

const getUrl = (place: Place) => window.location.pathname + formatPlace(place);

/**
 * The visitor's place in the calendar, in step with the address.
 * Only for components that render in the browser.
 */
export function usePlace() {
  const [place, setPlace] = useState(() => parsePlace(window.location.search));

  // The same place keeps its identity, so that an animation in progress is not started again
  const show = useCallback(
    (next: Place) =>
      startTransition(() => setPlace((current) => (formatPlace(current) === formatPlace(next) ? current : next))),
    []
  );

  useEffect(() => {
    const handlePopState = () => {
      // A name that is being written is saved when its field loses the focus, and the field is about to go
      if (document.activeElement instanceof HTMLTextAreaElement) document.activeElement.blur();
      show(parsePlace(window.location.search));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [show]);

  /** Another view. The back button returns. */
  const open = (next: Place) => {
    window.history.pushState(null, "", getUrl(next));
    show(next);
  };

  /** Another place in the same view. It takes the entry of this one, so that the back button leads to the previous view. */
  const change = (next: Place) => {
    window.history.replaceState(null, "", getUrl(next));
    show(next);
  };

  return { place, open, change };
}
