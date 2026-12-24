"use client";

import { useEffectEvent, useLayoutEffect, useRef, type ReactNode } from "react";

interface PopoverProps {
  label: string;
  /** The button that opened it. It gets the focus back. */
  anchor: HTMLElement;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A small panel next to its button, or a sheet at the bottom of a phone.
 *
 * The Popover API puts it above everything else, and CSS anchor positioning places it (see parts.css).
 * Closing is handled here for every browser, so those without the API behave the same.
 */
export function Popover({ label, anchor, onClose, children }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);

  useLayoutEffect(() => {
    const popover = ref.current;
    if (!popover) return;

    const isInside = (target: EventTarget | null) =>
      target instanceof Node && (popover.contains(target) || anchor.contains(target));

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        anchor.focus();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!isInside(event.target)) close();
    };
    const handleFocusOut = (event: FocusEvent) => {
      if (event.relatedTarget && !isInside(event.relatedTarget)) close();
    };

    anchor.style.setProperty("anchor-name", "--popover-anchor");
    popover.showPopover?.();
    popover.focus();
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    popover.addEventListener("focusout", handleFocusOut);

    return () => {
      popover.removeEventListener("focusout", handleFocusOut);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      popover.hidePopover?.();
      anchor.style.removeProperty("anchor-name");
    };
  }, [anchor]);

  return (
    <div ref={ref} popover="manual" role="dialog" aria-label={label} tabIndex={-1} className="popover">
      {children}
    </div>
  );
}
