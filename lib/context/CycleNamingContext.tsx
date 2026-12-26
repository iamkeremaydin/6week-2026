"use client";

import React, { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import {
  countNames,
  getCycleNames,
  getCycleNamesStatus,
  resetCycleNames,
  restoreCycleNames,
  saveCycleName,
  subscribeToCycleNames,
} from '@/lib/calendar/cycle-names';
import type { CycleLabels } from '@/lib/calendar/types';

interface RemovedNames {
  year: number;
  names: CycleLabels;
  /** The cycle whose name was removed. Missing after the whole year was reset. */
  cycleNumber?: number;
}

interface CycleNamingContextType {
  getCycleName: (cycleNumber: number) => string | undefined;
  /** An empty name removes the one that is stored. */
  setCycleName: (cycleNumber: number, name: string) => void;
  /** How many cycles of the year have a name. */
  nameCount: number;
  /** Removes all names of the year, also when the stored ones cannot be read. */
  resetNames: () => void;
  /** What was removed last, until it is restored or forgotten. */
  removed: RemovedNames | null;
  restoreRemoved: () => void;
  forgetRemoved: () => void;
  /** Anything but "saved" means that new names are lost when the page closes. */
  status: ReturnType<typeof getCycleNamesStatus>;
}

const CycleNamingContext = createContext<CycleNamingContextType | undefined>(undefined);

const NO_NAMES: CycleLabels = {};

/**
 * Provides the user-defined cycle names of one calendar year.
 * Names are read from localStorage and written only when the user edits one.
 */
export function CycleNamingProvider({ year, children }: { year: number; children: React.ReactNode }) {
  const cycleNames = useSyncExternalStore(
    subscribeToCycleNames,
    () => getCycleNames(year),
    () => NO_NAMES
  );
  const status = useSyncExternalStore(
    subscribeToCycleNames,
    () => getCycleNamesStatus(year),
    () => 'saved' as const
  );

  const [removed, setRemoved] = useState<RemovedNames | null>(null);

  const getCycleName = useCallback((cycleNumber: number): string | undefined => {
    const name: unknown = cycleNames[cycleNumber];
    return typeof name === 'string' && name ? name : undefined;
  }, [cycleNames]);

  const setCycleName = useCallback((cycleNumber: number, name: string) => {
    const previous = getCycleName(cycleNumber);
    saveCycleName(year, cycleNumber, name);
    if (!name.trim()) {
      if (previous) setRemoved({ year, cycleNumber, names: { [cycleNumber]: previous } });
    } else {
      // A new name takes the place of the removed one
      setRemoved((current) => (current?.year === year && current.cycleNumber === cycleNumber ? null : current));
    }
  }, [year, getCycleName]);

  const nameCount = countNames(cycleNames);

  const resetNames = useCallback(() => {
    const names = resetCycleNames(year);
    if (names) setRemoved({ year, names });
  }, [year]);

  const restoreRemoved = useCallback(() => {
    if (removed) restoreCycleNames(removed.year, removed.names);
    setRemoved(null);
  }, [removed]);

  const forgetRemoved = useCallback(() => setRemoved(null), []);

  const value = useMemo(
    () => ({ getCycleName, setCycleName, nameCount, resetNames, removed, restoreRemoved, forgetRemoved, status }),
    [getCycleName, setCycleName, nameCount, resetNames, removed, restoreRemoved, forgetRemoved, status]
  );

  return (
    <CycleNamingContext.Provider value={value}>
      {children}
    </CycleNamingContext.Provider>
  );
}

/**
 * Hook to access cycle naming context.
 * Provides functions to get and set the cycle names of the displayed year.
 */
export function useCycleNaming() {
  const context = useContext(CycleNamingContext);
  if (context === undefined) {
    throw new Error('useCycleNaming must be used within a CycleNamingProvider');
  }
  return context;
}
