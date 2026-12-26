"use client";

import { useEffect, type ReactNode } from "react";
import { useToday } from "@/hooks/useToday";
import { isMoveDue } from "@/lib/address";
import { leaveFor } from "@/lib/navigate";
import { getTransferUrl } from "@/lib/transfer";

/**
 * Sends people from the old address to the new one when it is time, also in a tab that stayed open.
 * The calendar goes away first, which saves what was being written.
 */
export function AddressGate({ children }: { children: ReactNode }) {
  const today = useToday();
  const isLeaving = today !== null && isMoveDue(today);

  useEffect(() => {
    if (isLeaving) leaveFor(getTransferUrl());
  }, [isLeaving]);

  return isLeaving ? null : children;
}
