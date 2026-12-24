"use client";

import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Popover } from "@/components/Popover";
import { useCycleText } from "@/hooks/useCycleText";
import type { FilterOptions } from "@/lib/calendar/types";
import { hasFilter } from "@/lib/calendar/weeks";

interface FiltersProps {
  cycleNumbers: number[];
  filterOptions: FilterOptions;
  onFilterChange: (options: FilterOptions) => void;
}

const BLOCK_TYPES = ["all", "work", "rest"] as const;

/** Work/rest and single-cycle filters. The shapes on the buttons double as the legend. */
function FilterControls({ cycleNumbers, filterOptions, onFilterChange }: FiltersProps) {
  const t = useTranslations("filters");
  const tCycle = useTranslations("cycle");
  const { getCycleOption } = useCycleText();
  const selectId = useId();

  return (
    <>
      <div role="group" aria-label={t("type")} className="pill-switch">
        {BLOCK_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={(filterOptions.blockType ?? "all") === type}
            onClick={() => onFilterChange({ ...filterOptions, blockType: type })}
          >
            {type !== "all" && <i className={`shape shape-${type}`} />}
            {t(type)}
          </button>
        ))}
      </div>
      <label htmlFor={selectId} className="sr-only">
        {t("cycle")}
      </label>
      <select
        id={selectId}
        className="select"
        value={filterOptions.cycleNumber ?? ""}
        onChange={(event) =>
          onFilterChange({ ...filterOptions, cycleNumber: Number(event.target.value) || undefined })
        }
      >
        <option value="">{t("allCycles")}</option>
        {cycleNumbers.map((cycleNumber) => (
          <option key={cycleNumber} value={cycleNumber}>
            {/* The chosen cycle shows its number only, so that a long name is never cut off in the closed list */}
            {cycleNumber === filterOptions.cycleNumber
              ? tCycle("name", { number: cycleNumber })
              : getCycleOption(cycleNumber)}
          </option>
        ))}
      </select>
    </>
  );
}

/** The filters stand in the toolbar on wide screens and open from a button on phones. */
export function Filters(props: FiltersProps) {
  const { filterOptions, onFilterChange } = props;
  const t = useTranslations("filters");
  const tWeek = useTranslations("week");
  const [isOpen, setIsOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const inlineRef = useRef<HTMLDivElement>(null);
  const activeCount = Number((filterOptions.blockType ?? "all") !== "all") + Number(Boolean(filterOptions.cycleNumber));

  const isActive = hasFilter(filterOptions);
  const reset = () => onFilterChange({ blockType: "all" });

  return (
    <div className="filters">
      <div ref={inlineRef} className="filters-inline">
        <FilterControls {...props} />
        {isActive && (
          <button
            type="button"
            className="button"
            onClick={() => {
              reset();
              // This button disappears when used, so the focus moves to the first filter
              inlineRef.current?.querySelector("button")?.focus();
            }}
          >
            {t("reset")}
          </button>
        )}
      </div>
      <button
        ref={setAnchor}
        type="button"
        className="button filters-toggle"
        aria-expanded={isOpen}
        data-active={activeCount > 0 || undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        {t("toggle", { count: activeCount })}
      </button>
      {isOpen && anchor && (
        <Popover label={t("toggle", { count: 0 })} anchor={anchor} onClose={() => setIsOpen(false)}>
          <div className="filters-panel">
            <FilterControls {...props} />
            <div className="popover-actions">
              {isActive && (
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    reset();
                    setIsOpen(false);
                    anchor.focus();
                  }}
                >
                  {t("reset")}
                </button>
              )}
              <button
                type="button"
                className="button button-solid"
                onClick={() => {
                  setIsOpen(false);
                  anchor.focus();
                }}
              >
                {tWeek("close")}
              </button>
            </div>
          </div>
        </Popover>
      )}
    </div>
  );
}
