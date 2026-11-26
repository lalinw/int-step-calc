"use client";

import { createContext, useContext, useMemo } from "react";
import { localStorageColorSchemeManager, MantineProvider } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { I18nProvider } from "./I18nProvider";
import { buildTheme, DEFAULT_ACCENT, isAccent, type Accent } from "@/lib/theme";
import { STORAGE_KEYS } from "@/lib/storage";

// The manager holds functions, so it has to be created on the client side.
const colorSchemeManager = localStorageColorSchemeManager({ key: STORAGE_KEYS.colorScheme });

const AccentContext = createContext<{ accent: Accent; setAccent: (a: Accent) => void } | null>(null);

/** Current accent color and its setter, for the color menu. */
export function useAccent() {
  const ctx = useContext(AccentContext);
  if (!ctx) throw new Error("useAccent must be used inside Providers");
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  // Accent color, saved in localStorage next to the account data.
  const [accent, setAccent] = useLocalStorage<Accent>({
    key: STORAGE_KEYS.accent,
    defaultValue: DEFAULT_ACCENT,
    deserialize: (raw) => {
      try {
        const v: unknown = raw ? JSON.parse(raw) : undefined;
        return isAccent(v) ? v : DEFAULT_ACCENT;
      } catch {
        return DEFAULT_ACCENT;
      }
    },
  });
  const theme = useMemo(() => buildTheme(accent), [accent]);

  return (
    // Follows the device's light/dark setting until the user picks one with the toggle.
    <MantineProvider theme={theme} defaultColorScheme="auto" colorSchemeManager={colorSchemeManager}>
      <AccentContext.Provider value={{ accent, setAccent }}>
        <I18nProvider>{children}</I18nProvider>
      </AccentContext.Provider>
    </MantineProvider>
  );
}
