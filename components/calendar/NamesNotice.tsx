"use client";

import { useTranslations } from "next-intl";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";

/** Warns that names added for this year will not survive a reload. */
export function NamesNotice({ year }: { year: number }) {
  const t = useTranslations("naming");
  const { status } = useCycleNaming();

  if (status === "saved") {
    return null;
  }

  return (
    <div className="notice">
      <p>{status === "unreadable" ? t("unreadable", { year }) : t("unsaved")}</p>
    </div>
  );
}
