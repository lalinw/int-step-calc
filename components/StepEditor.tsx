"use client";

import { Button, CloseButton, Text, Tooltip } from "@mantine/core";
import { NumericField } from "./NumericField";
import { Num } from "./Num";
import { useI18n } from "./I18nProvider";
import { brackets, sortSteps, yearInterest } from "@/lib/interest";
import type { Step } from "@/lib/types";

type Props = {
  steps: Step[];
  balance: number;
  frequency?: number;
  /** Show the steps as plain values, with no remove or add buttons. */
  readOnly?: boolean;
  onChange: (steps: Step[]) => void;
};

const COLUMNS = "sm:grid-cols-[150px_110px_110px_120px_100px_32px]";

/** Shows, and in edit mode changes, an account's steps. The first step always starts at 0; the last one covers everything above it. */
export function StepEditor({ steps, balance, frequency, readOnly = false, onChange }: Props) {
  const { t } = useI18n();
  // Read-only fields drop their box and spinners so they read as values, not inputs.
  const fieldMode = readOnly ? ({ readOnly: true, variant: "unstyled", hideControls: true } as const) : {};
  // "Balance in step" is the starting balance; interest is the whole year, compounded at the pay frequency.
  const byStep = new Map(brackets({ steps, balance }).map((b) => [b.id, b]));
  const interestByStep = yearInterest({ steps, balance, frequency }).byStep;

  const update = (id: string, patch: Partial<Step>) =>
    onChange(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  // Keep steps ordered by range once the user finishes typing (sorting while typing would move the row).
  const commitOrder = () => {
    const sorted = sortSteps(steps);
    if (sorted.some((s, i) => s !== steps[i])) onChange(sorted);
  };

  const addStep = () => {
    const last = steps[steps.length - 1];
    onChange([...steps, { id: crypto.randomUUID(), from: last.from + 10000, rate: last.rate }]);
  };

  return (
    <div className="flex flex-col gap-2 pt-3">
      <div className={`hidden gap-2 text-xs text-[var(--mantine-color-dimmed)] sm:grid ${COLUMNS}`}>
        <span>{t("from")}</span>
        <span>{t("upTo")}</span>
        <span>{t("ratePerYear")}</span>
        <span className="text-right">{t("balanceInStep")}</span>
        <span className="text-right">{t("interestPerYear")}</span>
      </div>
      {steps.map((step, i) => {
        const next = steps[i + 1];
        // "Up to" is edited here, but stored as the next step's "from" (the last step has no upper bound).
        const outOfOrder = next !== undefined && next.from <= step.from;
        const bracket = byStep.get(step.id);
        const rateField = (
          <NumericField
            aria-label={t("ratePerYear")}
            size="xs"
            value={step.rate}
            {...fieldMode}
            min={0}
            allowNegative={false}
            decimalScale={2}
            fixedDecimalScale
            step={0.25}
            // Read-only shows "2.25%"; while editing, the % sits outside the box.
            suffix={readOnly ? "%" : undefined}
            className={readOnly ? undefined : "min-w-0 flex-1"}
            onNumberChange={(rate) => update(step.id, { rate })}
          />
        );
        return (
          <div key={step.id} className={`grid grid-cols-2 items-start gap-2 ${COLUMNS}`}>
            <Text size="xs" className="pt-1.5 tabular-nums" aria-label={t("from")}>
              <Num value={step.from} />
            </Text>
            {next && readOnly ? (
              // Read-only: same look as "From" (2 decimals, smaller decimal digits).
              <Text size="xs" className="pt-1.5 tabular-nums" aria-label={t("upTo")}>
                <Num value={next.from} />
              </Text>
            ) : next ? (
              <NumericField
                aria-label={t("upTo")}
                size="xs"
                value={next.from}
                {...fieldMode}
                min={0}
                allowNegative={false}
                thousandSeparator=","
                decimalScale={2}
                fixedDecimalScale
                error={outOfOrder ? t("mustBeAbove") : undefined}
                onNumberChange={(to) => update(next.id, { from: to })}
                onBlur={commitOrder}
              />
            ) : (
              <Text size="xs" className="pt-1.5">
                {t("andAbove")}
              </Text>
            )}
            {readOnly ? (
              rateField
            ) : (
              <div className="flex items-center gap-1.5">
                {rateField}
                <Text size="xs" aria-hidden>
                  %
                </Text>
              </div>
            )}
            <Text size="xs" c="dimmed" className="pt-1.5 text-right tabular-nums" aria-label={t("balanceInStep")}>
              <Num value={bracket?.portion ?? 0} />
            </Text>
            <Text size="sm" fw={600} className="pt-1 text-right tabular-nums" aria-label={t("stepInterest")}>
              <Num value={interestByStep.get(step.id) ?? 0} />
            </Text>
            {/* The first step (from 0) can't be removed, so it gets no button. */}
            {!readOnly && i > 0 && (
              // Tooltip to the right of the button, centered on it, no pointer.
              <Tooltip label={t("removeStep")} position="right" offset={8}>
                <CloseButton aria-label={t("removeStep")} onClick={() => onChange(steps.filter((s) => s.id !== step.id))} />
              </Tooltip>
            )}
          </div>
        );
      })}
      {!readOnly && (
        <div>
          <Button size="compact-sm" variant="light" onClick={addStep}>
            {t("addStep")}
          </Button>
        </div>
      )}
    </div>
  );
}
