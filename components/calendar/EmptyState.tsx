"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

interface EmptyStateProps {
  message: string;
  /** Missing when no filter hides the weeks. */
  onResetFilter?: () => void;
  /** A more direct way out than clearing the filter. */
  children?: ReactNode;
}

/** Says why no week is shown and offers a way out. */
export function EmptyState({ message, onResetFilter, children }: EmptyStateProps) {
  const t = useTranslations("filters");

  return (
    <div className="empty" aria-live="polite">
      <p>{message}</p>
      {children}
      {onResetFilter && (
        <button type="button" className="quiet-button" onClick={onResetFilter}>
          {t("reset")}
        </button>
      )}
    </div>
  );
}
