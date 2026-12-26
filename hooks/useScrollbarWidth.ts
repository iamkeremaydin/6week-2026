"use client";

import { useLayoutEffect, type RefObject } from "react";

/** Puts the width of the scrollbar into `--scrollbar`, so that content keeps the right edge of the parts above it. */
export function useScrollbarWidth(ref: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const element = ref.current!;
    const measure = () => element.style.setProperty("--scrollbar", `${element.offsetWidth - element.clientWidth}px`);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [ref]);
}
