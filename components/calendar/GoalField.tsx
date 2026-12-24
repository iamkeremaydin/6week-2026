"use client";

import { useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";

/**
 * The name of a cycle as a field that is always open.
 * Enter saves and moves on to the next cycle, leaving the field saves, Escape cancels, and an empty field changes nothing.
 */
export function GoalField({ cycleNumber, isLast }: { cycleNumber: number; isLast: boolean }) {
  const t = useTranslations("naming");
  const { getCycleName, setCycleName } = useCycleNaming();
  const [draft, setDraft] = useState<string | null>(null);

  const value = draft ?? getCycleName(cycleNumber) ?? "";

  const save = () => {
    if (draft?.trim()) {
      setCycleName(cycleNumber, draft.trim());
    }
    setDraft(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter") {
      event.preventDefault();
      const field = event.currentTarget;
      const fields = [...(field.closest("ol")?.querySelectorAll("textarea") ?? [])];
      const next = fields[fields.indexOf(field) + 1];
      // Leaving the field saves it. After the last cycle this also closes the keyboard of a phone.
      if (next) {
        next.focus();
        next.select();
      } else {
        field.blur();
      }
    } else if (event.key === "Escape") {
      setDraft(null);
    }
  };

  return (
    // The copy of the text gives the field its height, so that long names wrap instead of being cut off
    <div className="goal" data-text={value || t("goal")} data-long={value.length > 36 || undefined}>
      <textarea
        rows={1}
        aria-label={t("label", { number: cycleNumber })}
        placeholder={t("goal")}
        enterKeyHint={isLast ? "done" : "next"}
        autoComplete="off"
        value={value}
        onChange={(event) => setDraft(event.target.value.replace(/\s*\n\s*/g, " "))}
        onBlur={save}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
