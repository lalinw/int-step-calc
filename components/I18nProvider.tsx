"use client";

import { createContext, useContext, useEffect } from "react";
import { useLocalStorage } from "@mantine/hooks";
import { isLanguage, translate, type Language, type MessageKey } from "@/lib/i18n";
import { STORAGE_KEYS } from "@/lib/storage";

type I18n = {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: MessageKey, params?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18n | null>(null);

/** Holds the chosen UI language (saved in localStorage next to the account data). */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useLocalStorage<Language>({
    key: STORAGE_KEYS.language,
    defaultValue: "en",
    deserialize: (raw) => {
      try {
        const v: unknown = raw ? JSON.parse(raw) : undefined;
        return isLanguage(v) ? v : "en";
      } catch {
        return "en";
      }
    },
  });

  // Keep <html lang> in step so screen readers and fonts use the right language.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t: I18n["t"] = (key, params) => translate(lang, key, params);
  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
