"use client";

import React, { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import { getCycleNames, getCycleNamesStatus, saveCycleName, subscribeToCycleNames } from '@/lib/calendar/cycle-names';
import type { CycleLabels } from '@/lib/calendar/types';

interface CycleNamingContextType {
  getCycleName: (cycleNumber: number) => string | undefined;
  setCycleName: (cycleNumber: number, name: string) => void;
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

  const getCycleName = useCallback((cycleNumber: number): string | undefined => {
    const name: unknown = cycleNames[cycleNumber];
    return typeof name === 'string' && name ? name : undefined;
  }, [cycleNames]);

  const setCycleName = useCallback((cycleNumber: number, name: string) => {
    saveCycleName(year, cycleNumber, name);
  }, [year]);

  const value = useMemo(
    () => ({ getCycleName, setCycleName, status }),
    [getCycleName, setCycleName, status]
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
