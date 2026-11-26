/** A rate step: applies from `from` up to the next step's `from` (the last step is open-ended). */
export type Step = {
  id: string;
  from: number;
  /** Annual rate in percent, e.g. 2.5 = 2.50% per year. */
  rate: number;
};

/** An account with a single step is a flat-rate account. */
export type Account = {
  id: string;
  name: string;
  balance: number;
  steps: Step[];
  /** Interest payments per year, each added to the balance (1 = simple interest). Missing in older saved data. */
  frequency?: number;
};
