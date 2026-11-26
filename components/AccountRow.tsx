"use client";

import { ActionIcon, Badge, Button, Collapse, Group, Paper, Popover, Select, Text, TextInput, Tooltip } from "@mantine/core";
import { useState } from "react";
import { BracketBar } from "./BracketBar";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, PencilIcon, RefreshIcon, StairsIcon, TrashIcon } from "./icons";
import { useI18n } from "./I18nProvider";
import { NumericField } from "./NumericField";
import { Num } from "./Num";
import { formatRate } from "@/lib/format";
import { StepEditor } from "./StepEditor";
import { averageRate, normalizeAccount, PAY_FREQUENCIES, totalInterest } from "@/lib/interest";
import type { Account } from "@/lib/types";

/** Shared column template so the header, rows and footer line up. */
export const ROW_GRID = "grid grid-cols-1 items-center gap-3 md:grid-cols-[200px_minmax(0,1fr)_170px_170px]";

/**
 * Horizontal inset of the card's columns: 1px border + 40px action rail + 12px padding on the left,
 * 12px padding + 1px border on the right. The header and footer use it to line up with the cards.
 */
export const ROW_INSET = "pl-[53px] pr-[13px]";

/** Rail button tooltips: above the button, centered on it, no pointer (the rail sits too close to the window edge for a side tooltip). */
const RAIL_TOOLTIP = { position: "top", offset: 8 } as const;

type Props = {
  account: Account;
  scale: number;
  onChange: (account: Account) => void;
  onRemove: () => void;
};

export function AccountRow({ account, scale, onChange, onRemove }: Props) {
  // expanded: the steps panel is showing (read-only). editing: the steps can be changed.
  const { t } = useI18n();
  const frequencyOptions = PAY_FREQUENCIES.map((f) => ({ value: String(f.value), label: t(f.key) }));
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const stepCount = account.steps.length;
  const interest = totalInterest(account);
  const avgRate = averageRate(interest, account.balance);

  // Step edits apply as you type; saving tidies the account (steps in range order, 2 decimals)
  // and makes the steps read-only again, leaving the panel open.
  const save = () => {
    onChange(normalizeAccount(account));
    setEditing(false);
  };

  // Collapsing while editing saves first, so changes are never left half-done in a hidden panel.
  const collapse = () => {
    if (editing) save();
    setExpanded(false);
  };

  return (
    <Paper withBorder radius="md" className="flex overflow-hidden">
      {/* Action rail. Collapsed: down arrow ("Show more"). Open: Delete (icon height), Edit or, while editing, Save
          (the rest), and Collapse (icon height) at the bottom. */}
      <div className="flex w-10 shrink-0 flex-col border-r border-[var(--mantine-color-default-border)]">
        {expanded ? (
          <>
            <Popover position="right" withArrow shadow="md">
              <Popover.Target>
                <Tooltip label={t("delete")} {...RAIL_TOOLTIP}>
                  <Button variant="light" color="red" radius={0} aria-label={t("deleteAccount")} className="h-9 shrink-0 px-0">
                    <TrashIcon />
                  </Button>
                </Tooltip>
              </Popover.Target>
              <Popover.Dropdown>
                <Text size="sm" mb="xs">
                  {t("deleteConfirm", { name: account.name })}
                </Text>
                <Button size="xs" color="red" onClick={onRemove}>
                  {t("delete")}
                </Button>
              </Popover.Dropdown>
            </Popover>
            {editing ? (
              <Tooltip label={t("save")} {...RAIL_TOOLTIP}>
                <Button radius={0} aria-label={t("save")} className="h-auto flex-1 px-0" onClick={save}>
                  <CheckIcon />
                </Button>
              </Tooltip>
            ) : (
              <Tooltip label={t("editSteps")} {...RAIL_TOOLTIP}>
                {/* Same as the card: no border or fill; a faint grey only on hover (adapts to light and dark mode). */}
                <Button
                  variant="subtle"
                  color="gray"
                  radius={0}
                  aria-label={t("editSteps")}
                  className="h-auto flex-1 px-0"
                  onClick={() => setEditing(true)}
                >
                  <PencilIcon />
                </Button>
              </Tooltip>
            )}
            <Tooltip label={t("collapse")} {...RAIL_TOOLTIP}>
              <Button variant="light" radius={0} aria-label={t("collapse")} className="h-9 shrink-0 px-0" onClick={collapse}>
                <ChevronUpIcon />
              </Button>
            </Tooltip>
          </>
        ) : (
          <Tooltip label={t("showMore")} {...RAIL_TOOLTIP}>
            <Button
              variant="light"
              radius={0}
              aria-label={t("showMore")}
              className="h-auto flex-1 px-0"
              onClick={() => setExpanded(true)}
            >
              <ChevronDownIcon />
            </Button>
          </Tooltip>
        )}
      </div>

      <div className="min-w-0 flex-1 p-3">
        {/* Name on its own line, so the chip, bar, balance and interest below share one center line. */}
        <TextInput
          aria-label={t("accountName")}
          variant="unstyled"
          fw={600}
          value={account.name}
          onChange={(e) => onChange({ ...account, name: e.currentTarget.value })}
        />
        <div className={ROW_GRID}>
          <div className="min-w-0">
            <Group gap={6} wrap="nowrap">
              <Badge
                size="sm"
                variant="light"
                className="shrink-0"
                leftSection={stepCount === 1 ? undefined : <StairsIcon size={12} />}
              >
                {stepCount === 1 ? t("flat") : t("steps", { n: stepCount })}
              </Badge>
              <Tooltip label={t("interestPaidHint")} {...RAIL_TOOLTIP}>
                <Select
                  aria-label={t("interestPaid")}
                  size="xs"
                  w={120}
                  allowDeselect={false}
                  data={frequencyOptions}
                  value={String(account.frequency ?? 1)}
                  onChange={(v) => v && onChange({ ...account, frequency: Number(v) })}
                />
              </Tooltip>
            </Group>
          </div>

          <BracketBar account={account} scale={scale} />

          <NumericField
            aria-label={t("balance")}
            value={account.balance}
            min={0}
            allowNegative={false}
            thousandSeparator=","
            decimalScale={2}
            onNumberChange={(balance) => onChange({ ...account, balance })}
          />

          <Group justify="flex-end" gap="xs" wrap="nowrap">
            {/* The avg line floats above the number (outside the layout), so the number itself sits on the row's center line. */}
            <div className="relative text-right">
              <Text fw={700} size="lg" className="tabular-nums" aria-label={t("accountInterest")}>
                <Num value={interest} />
              </Text>
              <Text
                size="xs"
                c="dimmed"
                className="absolute right-0 bottom-full whitespace-nowrap tabular-nums"
                aria-label={t("weightedAvgRate")}
              >
                {t("avg")} {avgRate === null ? "—" : formatRate(avgRate)}
              </Text>
            </div>
            <Tooltip label={t("recalculate")}>
              <ActionIcon variant="subtle" aria-label={t("recalculate")} onClick={() => onChange(normalizeAccount(account))}>
                <RefreshIcon />
              </ActionIcon>
            </Tooltip>
          </Group>
        </div>

        <Collapse expanded={expanded}>
          <StepEditor
            steps={account.steps}
            balance={account.balance}
            frequency={account.frequency}
            readOnly={!editing}
            onChange={(steps) => onChange({ ...account, steps })}
          />
        </Collapse>
      </div>
    </Paper>
  );
}
