"use client";

import { useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";

/** Ends the introduction. It disappears with it, so it hands a focus it holds to the calendar. */
export function SkipIntro({ onSkip }: { onSkip: () => void }) {
  const t = useTranslations("how");
  const ref = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const button = ref.current;
    return () => {
      if (button && document.activeElement === button) {
        button.closest<HTMLElement>("#calendar")?.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <button ref={ref} type="button" className="button button-solid intro-skip" onClick={onSkip}>
      {t("skip")}
    </button>
  );
}
