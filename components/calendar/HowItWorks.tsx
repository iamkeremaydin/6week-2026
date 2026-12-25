"use client";

import { useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";

const STEPS = ["work", "rest", "repeat"] as const;
const SHAPES = ["work", "rest", "past", "current"] as const;

/** The method in three steps, and what the shapes in the calendar mean. Closed, because it is read once and not on every visit. */
export function HowItWorks() {
  const t = useTranslations("how");

  return (
    <details className="how">
      <summary>
        <h2>{t("title")}</h2>
        <ChevronIcon direction="down" />
      </summary>
      <ol>
        {STEPS.map((step) => (
          <li key={step}>
            <h3>{t(`${step}Title`)}</h3>
            <p>{t(`${step}Text`)}</p>
          </li>
        ))}
      </ol>
      <div className="legend">
        <h3>{t("legend")}</h3>
        <ul>
          {SHAPES.map((shape) => (
            <li key={shape}>
              <i className="legend-shape" data-shape={shape} />
              {t(`shapes.${shape}`)}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
