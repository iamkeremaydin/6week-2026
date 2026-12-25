"use client";

import { useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";

/**
 * The name of a cycle as a field that is always open.
 * Enter saves and moves on to the next cycle, leaving the field saves, Escape cancels, and an empty field changes nothing.
 * The label of a named goal says that it can be edited; it follows the saved name, so it stays the same while typing.
 * A cycle that is over no longer asks for a goal, but still takes one.
 */
export function GoalField({ cycleNumber, isLast, isOver }: { cycleNumber: number; isLast: boolean; isOver: boolean }) {
  const t = useTranslations("naming");
  const { getCycleName, setCycleName } = useCycleNaming();
  const [draft, setDraft] = useState<string | null>(null);

  const name = getCycleName(cycleNumber);
  const value = draft ?? name ?? "";
  const placeholder = t(isOver ? "noGoal" : "goal");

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
    <div className="goal" data-text={value || placeholder} data-long={value.length > 36 || undefined}>
      <textarea
        rows={1}
        aria-label={name ? t("edit", { number: cycleNumber, name }) : t("label", { number: cycleNumber })}
        placeholder={placeholder}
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
