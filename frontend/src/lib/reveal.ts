import type { CSSProperties } from "react";

/**
 * Props for an element that ScrollReveal should fade in on scroll. Spread it:
 * `<div {...reveal(120)}>`.
 *
 * - The stagger delay is rendered on the server (not set by ScrollReveal)
 *   so the HTML matches what React hydrates.
 * - Sections stream in behind <Suspense> and can arrive before React has
 *   hydrated them; ScrollReveal may already have added `is-visible` by then.
 *   suppressHydrationWarning keeps React from flagging that class.
 */
export function reveal(delayMs = 0) {
  return {
    "data-reveal": "",
    suppressHydrationWarning: true,
    style: delayMs
      ? ({ "--reveal-delay": `${delayMs}ms` } as CSSProperties)
      : undefined,
  };
}
