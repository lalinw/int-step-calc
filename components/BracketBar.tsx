"use client";

import { useState } from "react";
import { Tooltip } from "@mantine/core";
import { Num } from "./Num";
import { useI18n } from "./I18nProvider";
import { brackets, yearInterest } from "@/lib/interest";
import { formatAmount, formatCompact, formatRate } from "@/lib/format";
import { accentShade } from "@/lib/theme";
import type { Account } from "@/lib/types";

const pct = (value: number, scale: number) => `${Math.min(100, Math.max(0, (value / scale) * 100))}%`;

/**
 * Accent shade per rate within one account, kept in the bright pastel range: the lowest rate gets
 * the lightest shade (1), the highest the strongest pastel (5). Equal rates share a shade; a single
 * rate gets shade 4.
 */
function shadeForRate(rate: number, rates: number[]) {
  const distinct = [...new Set(rates)].sort((a, b) => a - b);
  if (distinct.length === 1) return 4;
  return 1 + Math.round((distinct.indexOf(rate) * 4) / (distinct.length - 1));
}

/** Gap between the cursor tip and the tooltip's top-left corner, in px; clears the ~20px pointer arrow. */
const CURSOR_GAP = 24;

/**
 * Diagonal "/////" hatching on the highlighted segment (hovered directly, or via its rate label).
 * Fine, tightly packed lines (1px every 3px) in the segment's text color at 50%, so they show on
 * both light and dark shades.
 */
const HATCH =
  "[background-image:repeating-linear-gradient(135deg,color-mix(in_srgb,currentColor_50%,transparent)_0_1px,transparent_1px_3px)]";

/**
 * Horizontal stacked bar of the account's brackets (solid), with the balance drawn
 * on top as an outlined, unfilled bar. Every bar on the page uses the same `scale`.
 */
export function BracketBar({ account, scale }: { account: Account; scale: number }) {
  const list = brackets(account);
  const rates = list.map((b) => b.rate);
  // Year of interest per step at the account's pay frequency (same as simple interest when paid yearly).
  const earned = yearInterest(account).byStep;
  // Step under the mouse, so its rate label above the bar can be highlighted too.
  const [hovered, setHovered] = useState<string | null>(null);
  const { t } = useI18n();

  return (
    // Only the bar itself takes up layout height, so it centers on the row like the other columns.
    <div className="relative w-full">
      {/* Rate labels float above the bar (outside the layout), anchored at each visible segment's middle,
          slanted 30° up to the right. */}
      <div className="absolute inset-x-0 bottom-full h-6" aria-hidden>
        {list
          .filter((b) => b.from < scale)
          .map((b, i) => (
            <span
              key={i}
              className="absolute bottom-0.5 origin-bottom-left -rotate-[30deg] text-[11px] whitespace-nowrap transition-colors"
              onMouseEnter={() => setHovered(b.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                left: pct((b.from + Math.min(b.to ?? scale, scale)) / 2, scale),
                // Hovered step: link color (brand blue, lighter in dark mode) and bold.
                color: hovered === b.id ? "var(--mantine-color-anchor)" : undefined,
                fontWeight: hovered === b.id ? 700 : 500,
              }}
            >
              {formatRate(b.rate)}
            </span>
          ))}
      </div>
      {/* overflow-hidden: steps reaching past the shared scale are cut off at the bar's end. */}
      <div className="relative h-10 w-full overflow-hidden">
      {list.map((b, i) => {
        const end = b.to ?? scale;
        const shade = shadeForRate(b.rate, rates);
        return (
          <Tooltip.Floating
            key={i}
            // Top-left corner sits just below the cursor, so the highlighted rate label above the bar stays visible.
            position="bottom-start"
            offset={CURSOR_GAP}
            label={
              // 3 columns: range over rate | arrow | "earns <interest>"; the last two span both rows, vertically centered.
              <div className="grid grid-cols-[auto_auto_auto] items-center gap-x-3">
                <span className="text-center">
                  <Num value={b.from} /> – {b.to === null ? t("andAbove") : <Num value={b.to} />}
                </span>
                <span className="row-span-2" aria-hidden>
                  →
                </span>
                <span className="row-span-2">
                  {t("earns")} <Num value={earned.get(b.id) ?? 0} />
                </span>
                <span className="text-center">@ {formatRate(b.rate)}</span>
              </div>
            }
          >
            {/* backgroundColor (not the `background` shorthand) so the hover hatching can add a background-image;
                color sets the hatching's currentColor. */}
            <div
              className={`absolute inset-y-1.5 border-r border-white/60 ${hovered === b.id ? HATCH : ""}`}
              onMouseEnter={() => setHovered(b.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                left: pct(b.from, scale),
                width: pct(end - b.from, scale),
                backgroundColor: accentShade(shade),
                color: accentShade(8),
              }}
            />
          </Tooltip.Floating>
        );
      })}
      {/* Balance: same scale, outlined only so the brackets stay visible beneath. */}
      <div
        aria-label={`${t("balance")} ${formatAmount(account.balance)}`}
        className="pointer-events-none absolute inset-y-0 left-0 rounded-sm border-2 border-dashed"
        style={{ width: pct(account.balance, scale), borderColor: "var(--mantine-color-text)" }}
      />
      </div>
    </div>
  );
}

/** Shared axis for the bar column, so the common scale is readable. */
export function ScaleAxis({ scale }: { scale: number }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div className="relative h-4 w-full text-[11px] text-[var(--mantine-color-dimmed)]">
      {ticks.map((t) => (
        <span
          key={t}
          className="absolute top-0"
          style={{ left: `${t * 100}%`, transform: t === 0 ? undefined : t === 1 ? "translateX(-100%)" : "translateX(-50%)" }}
        >
          {formatCompact(t * scale)}
        </span>
      ))}
    </div>
  );
}
