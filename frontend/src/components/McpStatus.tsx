"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

type State = "connecting" | "live" | "offline";

const MAX_WAIT_MS = 120_000;

/**
 * The page itself never waits on the backend (it's pre-rendered), but the
 * chat does. Pinging /api/health on load starts the free-tier Render
 * instance waking up while the visitor reads, and tells them whether the
 * assistant is ready yet.
 */
export default function McpStatus() {
  const [state, setState] = useState<State>("connecting");
  const [tools, setTools] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();

    async function ping() {
      while (!cancelled && Date.now() - started < MAX_WAIT_MS) {
        try {
          const res = await fetch(`${API_BASE_URL}/api/health`, {
            cache: "no-store",
            signal: AbortSignal.timeout(65_000),
          });
          if (res.ok) {
            const body = (await res.json().catch(() => null)) as {
              tools?: string[];
            } | null;
            if (cancelled) return;
            setTools(body?.tools?.length ?? 0);
            setState("live");
            return;
          }
        } catch {
          // Still waking (or a gateway timeout during spin-up) — retry.
        }
        await new Promise((r) => setTimeout(r, 3000));
      }
      if (!cancelled) setState("offline");
    }

    ping();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "live") {
    return (
      <p
        role="status"
        className="flex w-fit items-center gap-2 rounded-full border border-[var(--mint-strong)] bg-[var(--mint)] px-3 py-1 text-xs text-[var(--accent-ink)]"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-via)] opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-via)]" />
        </span>
        MCP server live{tools > 0 ? ` · ${tools} tools` : ""}
      </p>
    );
  }

  if (state === "offline") {
    return (
      <p
        role="status"
        className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs text-amber-800"
      >
        Assistant is offline right now — the portfolio above is fully
        available.
      </p>
    );
  }

  return (
    <p
      role="status"
      className="flex w-fit items-center gap-2 rounded-full border border-[var(--mint-strong)] bg-[var(--mint)] px-3 py-1 text-xs text-[var(--accent-ink)]"
    >
      <span className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-[var(--accent-via)] border-t-transparent" />
      Waking up the MCP server — can take up to a minute on first visit.
    </p>
  );
}
