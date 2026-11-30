/**
 * Shown inside the hero skeleton. Invisible for the normal case (data
 * arrives in a second or two) and fades in only if loading drags on — e.g.
 * the free-tier backend waking from sleep — so visitors know to wait.
 *
 * Pure CSS on purpose: React doesn't hydrate a Suspense fallback while its
 * server content is still streaming, so a useEffect timer here never runs.
 */
export default function SlowLoadNotice() {
  return (
    <p
      role="status"
      className="slow-notice flex items-center gap-2 rounded-full border border-[var(--mint-strong)] bg-[var(--mint)] px-4 py-2 text-xs text-[var(--accent-ink)]"
    >
      <span className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-[var(--accent-via)] border-t-transparent" />
      Waking up the MCP server — this can take up to a minute on the first
      visit. Feel free to try the chat meanwhile.
    </p>
  );
}
