"use client";

import { useState } from "react";
import { NumberInput, type NumberInputProps } from "@mantine/core";
import { toNumber } from "@/lib/format";

type Props = Omit<NumberInputProps, "value" | "onChange" | "onValueChange"> & {
  value: number;
  onNumberChange: (value: number) => void;
};

/**
 * NumberInput that keeps the text being typed separately from the stored number,
 * so clearing the field doesn't force a "0" in front of whatever is typed next.
 */
export function NumericField({ value, onNumberChange, onBlur, ...props }: Props) {
  const [text, setText] = useState<number | string>(value);

  // Follow changes made elsewhere (e.g. refresh), but leave an in-progress edit alone.
  if (toNumber(text) !== value) setText(value);

  return (
    <NumberInput
      {...props}
      value={text}
      onChange={(v) => {
        setText(v);
        onNumberChange(toNumber(v));
      }}
      onBlur={(e) => {
        setText(value); // show the stored number again, e.g. 0 after leaving a cleared field
        onBlur?.(e);
      }}
    />
  );
}
