"use client";

import { useEffect, useRef, useState } from "react";
import { postChat, type ChatTurn, type ToolCallLog } from "@/lib/api";

type DisplayMessage = ChatTurn & { toolCalls?: ToolCallLog[] };

const SAMPLE_QUESTIONS = [
  "What AI and MCP-related skills does this candidate have?",
  "How many years of experience does this candidate have?",
  "What frameworks do they know?",
  "Tell me about a recent project.",
];

export default function Chat() {
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollBoxRef = useRef<HTMLDivElement>(null);

  // Keep the latest message in view within the message list itself (not
  // the page) so a long answer never strands the input/send button below
  // the fold — the scrollable area is this box alone.
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const history: ChatTurn[] = messages.map(({ role, content }) => ({
      role,
      content,
    }));

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const response = await postChat(trimmed, history);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.reply,
          toolCalls: response.tool_calls,
        },
      ]);
    } catch {
      setError(
        "Couldn't reach the chat service. Is the FastAPI backend (api/chat_server.py) running?"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card flex flex-col rounded-2xl">
      <div className="flex items-center gap-2 rounded-t-2xl border-b border-[var(--border)] bg-[var(--mint)] px-5 py-3">
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-via)] opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-via)]" />
        </span>
        <p className="text-xs text-[var(--muted)]">
          Answers are grounded in the candidate&apos;s portfolio data via MCP
          tools — not invented.
        </p>
      </div>

      <div
        ref={scrollBoxRef}
        className="thin-scrollbar flex max-h-[280px] flex-col gap-4 overflow-y-auto overscroll-contain px-5 py-4"
      >
        {messages.length === 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-[var(--muted)]">Try asking:</p>
            {SAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="w-fit rounded-full border border-[var(--mint-strong)] bg-[var(--mint)] px-3 py-1.5 text-left text-xs text-[var(--accent-ink)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent-via)] hover:bg-white hover:shadow-sm"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "user"
                ? "msg-enter ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-r from-[var(--accent-from)] to-[var(--accent-via)] px-4 py-2 text-sm text-white"
                : "msg-enter mr-auto max-w-[85%] rounded-2xl rounded-bl-sm border border-[var(--mint-strong)] bg-[var(--mint)] px-4 py-2 text-sm text-[var(--foreground)]"
            }
          >
            <p className="whitespace-pre-wrap">{m.content}</p>
            {m.toolCalls && m.toolCalls.length > 0 && (
              <details className="mt-2 text-xs opacity-70">
                <summary className="cursor-pointer">
                  MCP tools used: {m.toolCalls.map((t) => t.name).join(", ")}
                </summary>
                <ul className="mt-1 space-y-1">
                  {m.toolCalls.map((t, j) => (
                    <li key={j}>
                      <code>
                        {t.name}({JSON.stringify(t.arguments)})
                      </code>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        ))}

        {loading && (
          <div className="msg-enter mr-auto flex max-w-[85%] items-center gap-2 rounded-2xl rounded-bl-sm border border-[var(--mint-strong)] bg-[var(--mint)] px-4 py-2 text-sm text-[var(--muted)]">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent-via)] [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent-via)] [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent-via)]" />
            </span>
            Thinking
          </div>
        )}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t border-[var(--border)] px-4 py-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about skills, projects, experience…"
          className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm text-[var(--foreground)] outline-none transition-shadow placeholder:text-[var(--muted)] focus:border-[var(--accent-via)] focus:ring-4 focus:ring-emerald-500/10"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="btn-primary rounded-full px-4 py-2 text-sm font-medium transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
        >
          Send
        </button>
      </form>
    </div>
  );
}
