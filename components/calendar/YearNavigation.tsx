"use client";

import { m } from "motion/react";
import { useTranslations } from 'next-intl';

interface YearNavigationProps {
  year: number;
  onYearChange: (year: number) => void;
  onShowToday: () => void;
}

const BUTTON_CLASS =
  "flex items-center rounded-lg text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200";

function Chevron({ path }: { path: string }) {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
    </svg>
  );
}

/** Previous/next year buttons and a shortcut back to the current date. */
export function YearNavigation({ year, onYearChange, onShowToday }: YearNavigationProps) {
  const t = useTranslations('yearNavigation');

  return (
    <div
      role="group"
      aria-label={t('label')}
      className="flex items-center bg-white dark:bg-gray-900 rounded-lg p-1 shadow-lg border border-gray-200 dark:border-gray-800 gap-1"
    >
      <m.button
        type="button"
        onClick={() => onYearChange(year - 1)}
        aria-label={t('previousYear')}
        className={`${BUTTON_CLASS} p-3 sm:p-2`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Chevron path="M15 19l-7-7 7-7" />
      </m.button>
      <span role="status" className="px-1 text-sm font-bold tabular-nums">
        {year}
      </span>
      <m.button
        type="button"
        onClick={() => onYearChange(year + 1)}
        aria-label={t('nextYear')}
        className={`${BUTTON_CLASS} p-3 sm:p-2`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Chevron path="M9 5l7 7-7 7" />
      </m.button>
      <m.button
        type="button"
        onClick={onShowToday}
        className={`${BUTTON_CLASS} px-4 py-3 sm:px-3 sm:py-2`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {t('today')}
      </m.button>
    </div>
  );
}
