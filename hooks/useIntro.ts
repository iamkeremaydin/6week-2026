"use client";

import { useCallback, useEffect, useState } from "react";
import { listStorageKeys, writeStorage } from "@/lib/storage";
import { prefersReducedMotion } from "@/lib/motion";

const INTRO_KEY = "hasSeenIntro";

/** Anything the app has ever stored belongs to a returning visitor. */
const KNOWN_KEYS = [INTRO_KEY, "hasSeenCycleNamingHint", "preferred-theme", "preferred-locale"];

/**
 * 1: the year as one block, 2: the cycles part, 3: the rest weeks split off, 4: the calendar settles.
 * The values are milliseconds.
 */
const STEPS = { 1: 700, 2: 700, 3: 700, 4: 500 } as const;
export type IntroStep = keyof typeof STEPS;

/** Without storage nobody can tell a first visit from a later one, so it does not count as one. */
function isFirstVisit(): boolean {
  const keys = listStorageKeys();
  return keys !== null && !keys.some((key) => KNOWN_KEYS.includes(key) || key.startsWith("cycle-names-"));
}

/**
 * The introduction that divides the year. It plays by itself on the first visit only,
 * and changes nothing but the look of the finished calendar.
 */
export function useIntro() {
  const [isNew] = useState(isFirstVisit);
  const [step, setStep] = useState<IntroStep | null>(() => (isNew && !prefersReducedMotion() ? 1 : null));
  const isPlaying = step !== null;

  // Stored at the start, so that a reload in the middle does not begin again
  useEffect(() => {
    if (isNew) writeStorage(INTRO_KEY, "true");
  }, [isNew]);

  useEffect(() => {
    if (step === null) return;
    const timer = setTimeout(() => setStep(step === 4 ? null : ((step + 1) as IntroStep)), STEPS[step]);
    return () => clearTimeout(timer);
  }, [step]);

  const skip = useCallback(() => setStep(null), []);

  useEffect(() => {
    if (!isPlaying) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") skip();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, skip]);

  /** With reduced motion the finished year is all there is to show. */
  const replay = useCallback(() => setStep(prefersReducedMotion() ? null : 1), []);

  return { step, isNew, skip, replay };
}
