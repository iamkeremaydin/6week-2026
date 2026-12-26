"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ViewIcon } from "@/components/icons";
import { Popover } from "@/components/Popover";
import { WEEK_FILTERS, type WeekFilter as Filter } from "@/lib/calendar/weeks";

interface WeekFilterProps {
  filter: Filter;
  onFilterChange: (filter: Filter) => void;
}

function FilterSwitch({ filter, onFilterChange }: WeekFilterProps) {
  const t = useTranslations("filters");

  return (
    <div role="group" aria-label={t("label")} className="switch">
      {WEEK_FILTERS.map((option) => (
        <button key={option} type="button" aria-pressed={filter === option} onClick={() => onFilterChange(option)}>
          {t(option)}
        </button>
      ))}
    </div>
  );
}

/** All weeks, or only those of work or rest. */
export function WeekFilter(props: WeekFilterProps) {
  return (
    <div className="week-filter">
      <FilterSwitch {...props} />
    </div>
  );
}

/** The same choice behind one button, for phones. The button is filled while a filter is on. */
export function WeekFilterButton({ filter, onFilterChange }: WeekFilterProps) {
  const t = useTranslations("filters");
  const [isOpen, setIsOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);

  return (
    <>
      <button
        ref={setAnchor}
        type="button"
        className="round-button week-filter-button"
        aria-expanded={isOpen}
        aria-label={t("toggle", { type: filter })}
        data-active={filter !== "all" || undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        <ViewIcon name="filter" />
      </button>
      {isOpen && anchor && (
        <Popover label={t("label")} anchor={anchor} onClose={() => setIsOpen(false)}>
          <FilterSwitch
            filter={filter}
            onFilterChange={(next) => {
              onFilterChange(next);
              setIsOpen(false);
              anchor.focus();
            }}
          />
        </Popover>
      )}
    </>
  );
}
