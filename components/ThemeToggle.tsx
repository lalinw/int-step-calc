"use client";

import { useId } from "react";
import { ActionIcon, Tooltip, useComputedColorScheme, useMantineColorScheme } from "@mantine/core";
import { useI18n } from "./I18nProvider";

const RAYS = "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42";

/**
 * One icon that morphs with the theme: a sun in light mode, a moon in dark mode.
 * The shape is driven purely by CSS from <html data-mantine-color-scheme> (see .theme-icon in
 * globals.css), so the pre-rendered page and the browser always agree.
 */
export function ThemeToggle() {
  const { t } = useI18n();
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme("light", { getInitialValueInEffect: true });
  const maskId = `theme-icon-mask-${useId()}`;

  return (
    <Tooltip label={t("colorScheme")}>
      <ActionIcon
        variant="default"
        size="lg"
        aria-label={t("colorScheme")}
        onClick={() => setColorScheme(computed === "dark" ? "light" : "dark")}
      >
        <svg className="theme-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden>
          <mask id={maskId}>
            <rect width="24" height="24" fill="white" />
            {/* The "bite" that turns the disc into a crescent; moved away in light mode. */}
            <circle className="theme-icon-bite" cx="17" cy="7" r="7" fill="black" />
          </mask>
          <circle className="theme-icon-core" cx="12" cy="12" r="9" fill="currentColor" mask={`url(#${maskId})`} />
          <path className="theme-icon-rays" d={RAYS} stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      </ActionIcon>
    </Tooltip>
  );
}
