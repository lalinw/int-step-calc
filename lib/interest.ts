import type { MessageKey } from "./i18n";
import type { Account, Step } from "./types";

export type Bracket = {
  /** Id of the step this bracket comes from. */
  id: string;
  from: number;
  /** Upper bound, or null for the open-ended last bracket. */
  to: number | null;
  rate: number;
  /** Part of the balance that falls inside this bracket. */
  portion: number;
  /** Simple annual interest earned on `portion` (see yearInterest for compounding). */
  interest: number;
};

export const sortSteps = (steps: Step[]) => [...steps].sort((a, b) => a.from - b.from);

/** Splits the balance across brackets; each portion earns its own bracket's rate. */
export function brackets(account: Pick<Account, "steps" | "balance">): Bracket[] {
  const steps = sortSteps(account.steps);
  return steps.map((step, i) => {
    const to = i < steps.length - 1 ? steps[i + 1].from : null;
    const portion = Math.max(0, Math.min(account.balance, to ?? Infinity) - step.from);
    return { id: step.id, from: step.from, to, rate: step.rate, portion, interest: (portion * step.rate) / 100 };
  });
}

/** Balance-weighted average rate in percent (interest ÷ balance), or null when the balance is 0. */
export const averageRate = (interest: number, balance: number) =>
  balance > 0 ? (interest / balance) * 100 : null;

const round2 =(n: number) => Math.round(n * 100) / 100;

/** Cleans up an account for the refresh button: steps in range order, first step at 0, values at 2 decimals. */
export function normalizeAccount(account: Account): Account {
  const steps = sortSteps(account.steps).map((s, i) => ({
    ...s,
    from: i === 0 ? 0 : round2(Math.max(0, s.from)),
    rate: round2(Math.max(0, s.rate)),
  }));
  return { ...account, balance: round2(Math.max(0, account.balance)), steps };
}

/** How often interest is paid (and added to the balance) within the year. */
export const PAY_FREQUENCIES = [
  { value: 1, key: "yearly" },
  { value: 2, key: "semiAnnually" },
  { value: 4, key: "quarterly" },
  { value: 12, key: "monthly" },
  { value: 52, key: "weekly" },
  { value: 365, key: "daily" },
] as const satisfies readonly { value: number; key: MessageKey }[];

/**
 * One year of interest paid `frequency` times. Each payment is 1/frequency of the yearly tiered
 * interest on the current balance, and is added to the balance before the next payment, so a
 * growing balance can move into higher steps during the year. Frequency 1 is plain simple interest.
 */
export function yearInterest(
  account: Pick<Account, "steps" | "balance" | "frequency">,
): { total: number; byStep: Map<string, number> } {
  const periods = account.frequency ?? 1;
  const byStep = new Map<string, number>();
  let balance = account.balance;
  let total = 0;
  for (let p = 0; p < periods; p++) {
    let payment = 0;
    for (const b of brackets({ steps: account.steps, balance })) {
      const earned = b.interest / periods;
      byStep.set(b.id, (byStep.get(b.id) ?? 0) + earned);
      payment += earned;
    }
    balance += payment;
    total += payment;
  }
  return { total, byStep };
}

export const totalInterest = (account: Account) => yearInterest(account).total;

/** Space left past the highest balance on the shared scale (5%). */
const SCALE_HEADROOM = 1.05;

/**
 * Shared horizontal scale for every bar on the page: the highest balance plus a little headroom.
 * Steps that start beyond it are cut off at the bar's end. With no balances yet, it falls back
 * to the highest step threshold so the brackets still show.
 */
export function scaleMax(accounts: Account[]) {
  const topBalance = Math.max(0, ...accounts.map((a) => a.balance));
  const top = topBalance > 0 ? topBalance : Math.max(0, ...accounts.flatMap((a) => a.steps.map((s) => s.from)));
  return top > 0 ? top * SCALE_HEADROOM : 1;
}
