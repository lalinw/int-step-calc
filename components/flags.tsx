/**
 * Small inline flag images. Windows doesn't render flag emoji, so these are drawn as SVG.
 * Simplified for icon size (the US flag's stars aren't visible at 20px, so they're left out).
 */
const FLAG_CLASS = "inline-block h-[14px] w-[20px] shrink-0 rounded-[2px] ring-1 ring-black/10";

export const UsFlag = () => (
  <svg viewBox="0 0 7410 3900" preserveAspectRatio="none" className={FLAG_CLASS} aria-hidden>
    <rect width="7410" height="3900" fill="#b22234" />
    <path d="M0 450h7410M0 1050h7410M0 1650h7410M0 2250h7410M0 2850h7410M0 3450h7410" stroke="#fff" strokeWidth="300" />
    <rect width="2964" height="2100" fill="#3c3b6e" />
  </svg>
);

export const ThFlag = () => (
  <svg viewBox="0 0 900 600" preserveAspectRatio="none" className={FLAG_CLASS} aria-hidden>
    <rect width="900" height="600" fill="#a51931" />
    <rect y="100" width="900" height="400" fill="#f4f5f8" />
    <rect y="200" width="900" height="200" fill="#2d2a4a" />
  </svg>
);
