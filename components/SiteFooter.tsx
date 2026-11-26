"use client";

import { ActionIcon, Group, Text, Tooltip } from "@mantine/core";
import { GitHubIcon } from "./icons";
import { useI18n } from "./I18nProvider";

// TODO: replace with the project's GitHub repository URL.
const GITHUB_URL = "https://github.com/";

/**
 * Page footer. mt-auto pushes it to the bottom of the viewport when the content is short;
 * on a long page it simply follows the content with generous space above and below.
 */
export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="mt-auto pt-16 pb-8">
      <Group justify="space-between" className="border-t border-[var(--mantine-color-default-border)] pt-2">
        {/* The page is pre-rendered at build time, so the year may differ from the visitor's clock once. */}
        <Text size="sm" c="dimmed" suppressHydrationWarning>
          © {new Date().getFullYear()}
        </Text>
        <Tooltip label={t("github")}>
          <ActionIcon
            component="a"
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="subtle"
            color="gray"
            aria-label={t("githubRepository")}
          >
            <GitHubIcon />
          </ActionIcon>
        </Tooltip>
      </Group>
    </footer>
  );
}
