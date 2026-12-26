"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { PencilIcon } from "@/components/icons";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";

interface GoalFieldProps {
  cycleNumber: number;
  isLast: boolean;
  isOver: boolean;
  /** What the empty field says instead of its usual text. */
  prompt?: string;
}

/**
 * The name of a cycle. Without one it is an open field, with one it is a button that opens the field.
 * Enter saves: a first name moves on to the next cycle without one, a changed name returns to its button.
 * Leaving the field saves, Escape cancels, and an empty field changes nothing.
 * A cycle that is over no longer asks for a goal, but still takes one.
 */
export function GoalField({ cycleNumber, isLast, isOver, prompt }: GoalFieldProps) {
  const t = useTranslations("naming");
  const { getCycleName, setCycleName } = useCycleNaming();
  const [draft, setDraft] = useState<string | null>(null);
  const goalRef = useRef<HTMLDivElement>(null);

  const name = getCycleName(cycleNumber);
  const isOpen = !name || draft !== null;
  const value = draft ?? "";
  const placeholder = prompt ?? t(isOver ? "noGoal" : "goal");
  // The last letters share a line with the pencil. Not the whole last word, because that can be longer than the line.
  const [, start, end] = /^([\s\S]*?)(\S{0,8})$/u.exec(name ?? "")!;

  const open = () => {
    // At once, because phones show the keyboard only if the focus belongs to the tap
    flushSync(() => setDraft(name ?? ""));
    const field = goalRef.current?.querySelector("textarea");
    field?.focus();
    field?.select();
  };

  const save = () => {
    const text = draft?.trim();
    if (text && text !== name) {
      setCycleName(cycleNumber, text);
    }
    setDraft(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter") {
      event.preventDefault();
      const goal = goalRef.current!;
      const goals = [...(goal.closest("ol")?.querySelectorAll(".goal") ?? [])];
      const next = name ? null : goals.slice(goals.indexOf(goal) + 1).find((other) => other.querySelector("textarea"));
      flushSync(save);
      // Without a next field, leaving this one also closes the keyboard of a phone
      if (next) next.querySelector("textarea")!.focus();
      else if (goal.querySelector("button")) goal.querySelector("button")!.focus();
      else event.currentTarget.blur();
    } else if (event.key === "Escape") {
      flushSync(() => setDraft(null));
      goalRef.current?.querySelector("button")?.focus();
    }
  };

  return (
    // The copy of the text gives the field its height, so that long names wrap instead of being cut off
    <div
      ref={goalRef}
      className="goal"
      data-text={isOpen ? value || placeholder : undefined}
      data-long={(draft ?? name ?? "").length > 36 || undefined}
    >
      {isOpen ? (
        <textarea
          rows={1}
          aria-label={t("label", { number: cycleNumber })}
          placeholder={placeholder}
          enterKeyHint={isLast || name ? "done" : "next"}
          autoComplete="off"
          value={value}
          onChange={(event) => setDraft(event.target.value.replace(/\s*\n\s*/g, " "))}
          onBlur={save}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <button type="button" aria-label={t("edit", { number: cycleNumber, name })} onClick={open}>
          {start}
          <span className="goal-end">
            {end}
            <PencilIcon />
          </span>
        </button>
      )}
    </div>
  );
}
