"use client";

import { useTranslations } from "next-intl";

const STEPS = ["work", "rest", "repeat"] as const;
const SHAPES = ["work", "rest", "past", "current"] as const;

/** The method in three steps, and what the shapes in the calendar mean. */
export function HowItWorks() {
  const t = useTranslations("how");

  return (
    <section className="how" aria-labelledby="how-title">
      <h2 id="how-title">{t("title")}</h2>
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
    </section>
  );
}
