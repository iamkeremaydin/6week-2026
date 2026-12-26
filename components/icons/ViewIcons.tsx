import type { ReactNode } from "react";

const PATHS: Record<"year" | "month" | "agenda" | "filter", ReactNode> = {
  year: <path d="M3 5h9M3 10h9M3 15h9M16 5h1M16 10h1M16 15h1" />,
  month: <path d="M3.5 4.5h13v12h-13zM3.5 8.5h13M8 8.5v8M12.2 8.5v8M3.5 12.5h13" />,
  agenda: <path d="M3 5h2M8 5h9M3 10h2M8 10h9M3 15h2M8 15h9" />,
  filter: <path d="M3 5.5h14M5.5 10h9M8 14.5h4" />,
};

/** Year as rows of work and rest, month as a grid, agenda as a list, and lines that narrow for the filter. */
export function ViewIcon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
