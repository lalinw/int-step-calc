"use client";

import { Button, ColorSwatch, Menu } from "@mantine/core";
import { ChevronDownIcon } from "./icons";
import { useI18n } from "./I18nProvider";
import { useAccent } from "./Providers";
import { ACCENTS } from "@/lib/theme";

/** Swatch showing a palette's main shade. */
const Swatch = ({ accent }: { accent: string }) => (
  <ColorSwatch color={`var(--mantine-color-${accent}-5)`} size={16} withShadow={false} />
);

/** Button showing the current accent swatch; opens the list of pastel accents. */
export function ColorMenu() {
  const { t } = useI18n();
  const { accent, setAccent } = useAccent();

  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <Button variant="default" size="sm" px="xs" aria-label={t("color")} rightSection={<ChevronDownIcon />}>
          <Swatch accent={accent} />
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {ACCENTS.map(({ key, label }) => (
          <Menu.Item
            key={key}
            leftSection={<Swatch accent={key} />}
            onClick={() => setAccent(key)}
            fw={key === accent ? 700 : undefined}
            aria-current={key === accent ? "true" : undefined}
          >
            {t(label)}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
