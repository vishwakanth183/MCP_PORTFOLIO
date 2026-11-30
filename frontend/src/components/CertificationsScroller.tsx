"use client";

import { useRef } from "react";
import type { Certification } from "@/lib/api";

const HIGHLIGHTED_ISSUERS = ["Anthropic", "Google Cloud"];

function isHighlightedIssuer(issuer: string) {
  return HIGHLIGHTED_ISSUERS.includes(issuer) || issuer.startsWith("Microsoft");
}

// Highlighted issuers first (stable order preserved within each bucket) so
// the most relevant certifications are what a visitor scrolls past first.
function orderCertifications(certs: Certification[]) {
  const highlighted = certs.filter((c) => isHighlightedIssuer(c.issuer));
  const rest = certs.filter((c) => !isHighlightedIssuer(c.issuer));
  return [...highlighted, ...rest];
}

function CertCard({
  cert,
  highlighted,
}: {
  cert: Certification;
  highlighted: boolean;
}) {
  const className = highlighted
    ? "relative flex w-56 shrink-0 snap-start flex-col gap-1 rounded-2xl bg-gradient-to-br from-[var(--accent-from)] via-[var(--accent-via)] to-[var(--accent-to)] p-4 shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-600/30"
    : "relative flex w-44 shrink-0 snap-start flex-col gap-1 rounded-2xl border border-[var(--border)] bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-via)] hover:shadow-md";

  const content = (
    <>
      {cert.credential_url && (
        <svg
          viewBox="0 0 20 20"
          className={
            highlighted
              ? "absolute right-3 top-3 h-3.5 w-3.5 text-white/80"
              : "absolute right-3 top-3 h-3.5 w-3.5 text-[var(--muted)]"
          }
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 13 13 7" />
          <path d="M8.5 7H13v4.5" />
        </svg>
      )}
      <p
        className={
          highlighted
            ? "pr-4 text-[10px] font-semibold uppercase tracking-wide text-white/90"
            : "pr-4 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent-ink)]"
        }
      >
        {cert.issuer}
      </p>
      <p
        className={
          highlighted
            ? "pr-4 text-sm font-semibold leading-snug text-white"
            : "pr-4 text-sm leading-snug text-[var(--foreground)]"
        }
      >
        {cert.name}
      </p>
    </>
  );

  if (cert.credential_url) {
    return (
      <a
        href={cert.credential_url}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }
  return <div className={className}>{content}</div>;
}

function ArrowButton({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Scroll certifications ${direction}`}
      className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--foreground)] shadow-sm transition-all hover:scale-110 hover:border-[var(--accent-via)] hover:bg-[var(--mint)] hover:text-[var(--accent-ink)] sm:flex"
    >
      {direction === "left" ? (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
          <path d="M12.5 4 6 10l6.5 6 1.4-1.4L8.8 10l4.1-4.6z" />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
          <path d="M7.5 4 14 10l-6.5 6-1.4-1.4L11.2 10 7.1 5.4z" />
        </svg>
      )}
    </button>
  );
}

export default function CertificationsScroller({
  certifications,
}: {
  certifications: Certification[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollBy(amount: number) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: el.scrollLeft + amount, behavior: "smooth" });
  }

  return (
    <div className="flex items-center gap-2">
      <ArrowButton direction="left" onClick={() => scrollBy(-320)} />
      <div
        ref={scrollerRef}
        className="thin-scrollbar flex snap-x scroll-smooth gap-3 overflow-x-auto px-1 pb-3 pt-2"
      >
        {orderCertifications(certifications).map((c, i) => (
          <CertCard key={i} cert={c} highlighted={isHighlightedIssuer(c.issuer)} />
        ))}
      </div>
      <ArrowButton direction="right" onClick={() => scrollBy(320)} />
    </div>
  );
}
