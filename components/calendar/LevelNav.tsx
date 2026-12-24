"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";

interface LevelNavProps {
  /** The title of the level above. */
  parentTitle: string;
  onBack: () => void;
  children?: ReactNode;
}

/** The way back up, and the controls of the level next to it. */
export function LevelNav({ parentTitle, onBack, children }: LevelNavProps) {
  const t = useTranslations("cycleLevel");

  return (
    <div className="level-nav">
      <button type="button" className="quiet-button" onClick={onBack}>
        <ChevronIcon direction="left" />
        <span className="sr-only">{t("back")} </span>
        {parentTitle}
      </button>
      {children}
    </div>
  );
}
