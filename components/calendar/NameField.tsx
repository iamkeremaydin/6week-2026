"use client";

import { useEffectEvent, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { PencilIcon } from "@/components/icons";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";

const MAX_LENGTH = 80;

interface NameFieldProps {
  cycleNumber: number;
  /** A cycle that is over no longer asks for a name, but still takes one. */
  isOver: boolean;
  /** Someone clicked the field or wrote in it. */
  onSelect?: () => void;
}

/**
 * The name of a cycle: a text field that looks like text.
 * Enter and leaving the field save, and so does taking the field away. Escape cancels, and an empty field removes the name.
 * In a list of cycles, a first name moves on to the next cycle without one.
 */
export function NameField({ cycleNumber, isOver, onSelect }: NameFieldProps) {
  const t = useTranslations("naming");
  const tCycle = useTranslations("cycle");
  const { getCycleName, setCycleName } = useCycleNaming();
  // The name that the writing began with stays beside it, because another tab can change the stored one meanwhile
  const [draft, setDraft] = useState<{ text: string; from: string } | null>(null);
  const fieldRef = useRef<HTMLDivElement>(null);

  const name = getCycleName(cycleNumber) ?? "";
  const value = draft?.text ?? name;
  const placeholder = isOver ? tCycle("name", { number: cycleNumber }) : t("ask", { number: cycleNumber });

  const save = () => {
    if (draft === null) return;
    if (draft.text.trim() !== draft.from) setCycleName(cycleNumber, draft.text);
    setDraft(null);
  };

  // The field can go without losing the focus first: at New Year, or when a screen reader presses another year.
  // This still sees the year that the text was written in.
  const saveBeforeLeaving = useEffectEvent(save);
  useLayoutEffect(() => () => saveBeforeLeaving(), []);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter") {
      event.preventDefault();
      const field = fieldRef.current!;
      const fields = [...(field.closest("ol")?.querySelectorAll(".name-field") ?? [])];
      const next = !name && value.trim() ? fields.slice(fields.indexOf(field) + 1).find((other) => other.matches("[data-empty]")) : null;
      flushSync(save);
      // Without a next field, leaving this one also closes the keyboard of a phone
      if (next) next.querySelector("textarea")!.focus();
      else event.currentTarget.blur();
    } else if (event.key === "Escape") {
      flushSync(() => setDraft(null));
      event.currentTarget.blur();
    }
  };

  return (
    <div ref={fieldRef} className="name-field" data-empty={!value || undefined} data-long={value.length > 36 || undefined}>
      {/* The copy of the text gives the field its height, and the pencil its place after the last word */}
      <span className="name-copy" aria-hidden="true">
        {value || placeholder}
        <PencilIcon />
      </span>
      <textarea
        rows={1}
        maxLength={MAX_LENGTH}
        aria-label={t("label", { number: cycleNumber })}
        placeholder={placeholder}
        enterKeyHint="done"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onClick={onSelect}
        onChange={(event) => {
          setDraft({ text: event.target.value.replace(/\s*\n\s*/g, " "), from: draft?.from ?? name });
          onSelect?.();
        }}
        onBlur={save}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
