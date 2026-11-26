import { splitAmount } from "@/lib/format";

/**
 * A 2-decimal money amount whose decimal digits are drawn at two thirds of the surrounding
 * font size. The whole number and the decimal point stay at full size. Not used for percentages.
 */
export function Num({ value }: { value: number }) {
  const [whole, fraction] = splitAmount(value);
  return (
    <>
      {whole}
      <span className="text-[0.667em]">{fraction}</span>
    </>
  );
}
