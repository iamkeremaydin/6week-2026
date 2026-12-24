"use client";

import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { formatPlace, parsePlace, type Place } from "@/lib/calendar/place";

/** Stored with each entry of the browser history: the address of the level above, if the visitor came from there. */
interface EntryState {
  parent?: string;
}

const getEntry = () => (window.history.state ?? {}) as EntryState;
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

  const isGoingUp = useRef(false);

  useEffect(() => {
    const update = () => show(parsePlace(window.location.search));
    const handlePopState = () => {
      // React shows changes made during this event at once, without a transition. That is right for the buttons
      // and gestures of the browser, which can have an animation of their own, but not for the way up on the page.
      if (isGoingUp.current) setTimeout(update);
      else update();
      isGoingUp.current = false;
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [show]);

  /** One level deeper. The back button returns. */
  const open = (next: Place) => {
    window.history.pushState({ parent: formatPlace(place) } satisfies EntryState, "", getUrl(next));
    show(next);
  };

  /** Another place on the same level. It takes the entry of this one, so that the back button still leads up. */
  const change = (next: Place) => {
    window.history.replaceState({ parent: getEntry().parent } satisfies EntryState, "", getUrl(next));
    show(next);
  };

  /** One level up: the previous entry if the visitor came from there, or else a new address for this one. */
  const goUp = (parent: Place) => {
    if (getEntry().parent === formatPlace(parent)) {
      isGoingUp.current = true;
      window.history.back();
    } else {
      window.history.replaceState({}, "", getUrl(parent));
      show(parent);
    }
  };

  return { place, open, change, goUp };
}
