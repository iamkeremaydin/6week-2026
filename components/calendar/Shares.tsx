import type { CSSProperties } from "react";
import type { Days } from "@/lib/calendar/weeks";

export interface Share extends Days {
  key: number;
  title: string;
  text: string;
}

/**
 * How a period is shared, in words and as one bar. The words start above their part of the bar;
 * a part that is too small for them pushes them aside, but the bar itself keeps its proportions.
 * The goals of a month show work and rest. The months of a cycle only show their size, because its weeks follow below.
 */
export function Shares({ label, shares, of }: { label: string; shares: Share[]; of: "month" | "cycle" }) {
  const columns = shares.map(({ work, rest }) => `minmax(min-content, ${work + rest}fr)`).join(" ");

  return (
    <div className="shares" data-of={of}>
      <ul aria-label={label} style={{ "--columns": columns } as CSSProperties}>
        {shares.map(({ key, title, text }) => (
          <li key={key}>
            <strong>{title}</strong>
            <span className="shares-colon">: </span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <div className="shares-bar" aria-hidden="true">
        {shares.map(({ key, work, rest }) => (
          <span key={key} style={{ flexGrow: work + rest }}>
            {of === "cycle" ? (
              <i style={{ flexGrow: 1 }} />
            ) : (
              <>
                {work > 0 && <i data-type="work" style={{ flexGrow: work }} />}
                {rest > 0 && <i data-type="rest" style={{ flexGrow: rest }} />}
              </>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
