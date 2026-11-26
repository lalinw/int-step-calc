"use client";

import { Button, Container, Group, Stack, Text, Title } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { AccountRow, ROW_GRID, ROW_INSET } from "./AccountRow";
import { ScaleAxis } from "./BracketBar";
import { SiteFooter } from "./SiteFooter";
import { Num } from "./Num";
import { formatRate } from "@/lib/format";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageMenu } from "./LanguageMenu";
import { ColorMenu } from "./ColorMenu";
import { useI18n } from "./I18nProvider";
import { averageRate, scaleMax, totalInterest } from "@/lib/interest";
import { STORAGE_KEYS } from "@/lib/storage";
import type { Account } from "@/lib/types";

const step = (from: number, rate: number) => ({ id: crypto.randomUUID(), from, rate });

// Module-level so the storage hook gets a stable default.
const SAMPLE_ACCOUNTS: Account[] = [
  { id: crypto.randomUUID(), name: "Savings", balance: 35000, steps: [step(0, 1.5), step(10000, 2.25), step(25000, 3)] },
  { id: crypto.randomUUID(), name: "Checking", balance: 8000, steps: [step(0, 0.5)] },
];

const isAccountList = (v: unknown): v is Account[] =>
  Array.isArray(v) &&
  v.every((a) => typeof a?.balance === "number" && Array.isArray(a?.steps) && a.steps.length > 0);

/** Falls back to the sample data if storage is empty or holds something unexpected. */
function deserialize(raw: string | undefined): Account[] {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : undefined;
    return isAccountList(parsed) ? parsed : SAMPLE_ACCOUNTS;
  } catch {
    return SAMPLE_ACCOUNTS;
  }
}

export function Calculator() {
  const { t } = useI18n();
  const [accounts, setAccounts] = useLocalStorage<Account[]>({
    key: STORAGE_KEYS.accounts,
    defaultValue: SAMPLE_ACCOUNTS,
    deserialize,
  });

  const scale = scaleMax(accounts);
  const total = accounts.reduce((sum, a) => sum + totalInterest(a), 0);
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
  const portfolioRate = averageRate(total, totalBalance);

  const updateAccount = (next: Account) =>
    setAccounts((list) => list.map((a) => (a.id === next.id ? next : a)));

  const addAccount = () =>
    setAccounts((list) => [
      ...list,
      { id: crypto.randomUUID(), name: t("newAccountName", { n: list.length + 1 }), balance: 0, steps: [step(0, 0)] },
    ]);

  return (
    // At least viewport height, as a column, so the footer's mt-auto pins it to the bottom on short pages.
    <Container size="xl" pt="xl" className="flex min-h-dvh flex-col">
      <Stack gap="md">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <div className="min-w-0 flex-1">
            <Title order={2}>{t("title")}</Title>
            <Text c="dimmed" size="sm">
              {t("intro")}
            </Text>
            <Text c="dimmed" size="xs" mt={4}>
              {t("storageNote")}
            </Text>
          </div>
          <Group gap="xs" wrap="nowrap">
            <LanguageMenu />
            <ColorMenu />
            <ThemeToggle />
          </Group>
        </Group>

        <div className={`${ROW_GRID} ${ROW_INSET} hidden text-xs text-[var(--mantine-color-dimmed)] md:grid`}>
          <span>{t("account")}</span>
          <ScaleAxis scale={scale} />
          <span>{t("balance")}</span>
          <span className="text-right">{t("interestPerYear")}</span>
        </div>

        {accounts.map((account) => (
          <AccountRow
            key={account.id}
            account={account}
            scale={scale}
            onChange={updateAccount}
            onRemove={() => setAccounts((list) => list.filter((a) => a.id !== account.id))}
          />
        ))}

        {/* Rows on the shared grid so "Capital" and "Total" sit in the same label column. */}
        <div className={`${ROW_GRID} ${ROW_INSET} gap-y-1`}>
          <span className="hidden md:block" />
          <span className="hidden md:block" />
          <Text size="sm" c="dimmed" className="md:text-right">
            {t("capital")}
          </Text>
          <Text size="sm" c="dimmed" className="text-right tabular-nums" aria-label={t("capital")}>
            <Num value={totalBalance} />
          </Text>

          {/* Negative margin undoes ROW_INSET's left padding, so the button starts at the cards' outer edge. */}
          {/* Filled, like the Save button: the accent's shade 6 with auto-contrast text. */}
          <Button onClick={addAccount} className="-ml-[53px] justify-self-start">
            {t("addAccount")}
          </Button>
          <span className="hidden md:block" />
          <Text size="lg" fw={600} c="dimmed" className="md:text-right">
            {t("total")}
          </Text>
          <Text fw={700} size="xl" className="text-right tabular-nums" aria-label={t("totalInterest")}>
            <Num value={total} />
          </Text>

          {/* avg gets its own row so "Total" and the total interest share one line. */}
          <span className="hidden md:block" />
          <span className="hidden md:block" />
          <span className="hidden md:block" />
          <Text size="xs" c="dimmed" className="text-right tabular-nums" aria-label={t("portfolioAvgRate")}>
            {t("avg")} {portfolioRate === null ? "—" : formatRate(portfolioRate)}
          </Text>
        </div>
      </Stack>
      <SiteFooter />
    </Container>
  );
}
