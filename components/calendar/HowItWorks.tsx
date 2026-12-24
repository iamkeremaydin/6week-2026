"use client";

import { useTranslations } from "next-intl";

const STEPS = ["work", "rest", "repeat"] as const;
const STATES = ["past", "current", "future"] as const;

/** The method in three steps, and what the shapes in the calendar mean. */
export function HowItWorks({ onReplay }: { onReplay: () => void }) {
  const t = useTranslations("how");
  const tFilters = useTranslations("filters");

  return (
    <section className="how" aria-labelledby="how-title">
      <div className="how-head">
        <h2 id="how-title">{t("title")}</h2>
        <button type="button" className="button" onClick={onReplay}>
          {t("replay")}
        </button>
      </div>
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
          {STATES.map((state) => (
            <li key={state}>
              <i className="legend-shape" data-type="work" data-state={state} />
              <i className="legend-shape" data-type="rest" data-state={state} />
              {t(state)}
            </li>
          ))}
          <li>
            <i className="shape shape-work" /> {tFilters("work")}
          </li>
          <li>
            <i className="shape shape-rest" /> {tFilters("rest")}
          </li>
        </ul>
      </div>
    </section>
  );
}
