"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { themePreference, type Theme } from "@/lib/preferences";

const getServerTheme = (): Theme => "dark";

/** The chosen theme and a function that switches to the other one. */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const theme = useSyncExternalStore(themePreference.subscribe, themePreference.get, getServerTheme);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return {
    theme,
    toggleTheme: () => themePreference.set(theme === "dark" ? "light" : "dark"),
  };
}
