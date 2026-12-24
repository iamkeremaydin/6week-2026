"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, m } from "motion/react";
import { useTranslations } from "next-intl";
import { readStorage, writeStorage } from "@/lib/storage";

const NAMING_HINT_KEY = "hasSeenCycleNamingHint";

/** The hint only changes through this component, so there is nothing to subscribe to. */
const subscribeToNothing = () => () => {};

/** Says once that cycles can be named. */
export function NamingHint() {
  const t = useTranslations("naming");
  const [isDismissed, setIsDismissed] = useState(false);
  const hasSeenHint = useSyncExternalStore(
    subscribeToNothing,
    () => Boolean(readStorage(NAMING_HINT_KEY)),
    () => true
  );

  return (
    <AnimatePresence initial={false}>
      {!hasSeenHint && !isDismissed && (
        <m.div exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="hint">
          <p>{t("hint")}</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setIsDismissed(true);
              writeStorage(NAMING_HINT_KEY, "true");
            }}
          >
            {t("gotIt")}
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
