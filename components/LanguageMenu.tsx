"use client";

import { Button, Menu } from "@mantine/core";
import { ThFlag, UsFlag } from "./flags";
import { ChevronDownIcon } from "./icons";
import { useI18n } from "./I18nProvider";
import { LANGUAGES, type Language } from "@/lib/i18n";

const FLAGS: Record<Language, () => React.JSX.Element> = { en: UsFlag, th: ThFlag };

/** Flag button showing the current language; opens a list of the others. */
export function LanguageMenu() {
  const { lang, setLang, t } = useI18n();
  const Flag = FLAGS[lang];

  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <Button variant="default" size="sm" px="xs" aria-label={t("language")} rightSection={<ChevronDownIcon />}>
          <Flag />
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {LANGUAGES.map(({ code, name }) => {
          const ItemFlag = FLAGS[code];
          return (
            <Menu.Item
              key={code}
              leftSection={<ItemFlag />}
              onClick={() => setLang(code)}
              fw={code === lang ? 700 : undefined}
              aria-current={code === lang ? "true" : undefined}
            >
              {name}
            </Menu.Item>
          );
        })}
      </Menu.Dropdown>
    </Menu>
  );
}
