"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StreamingPlaceholder } from "@/components/StreamingPlaceholder";

interface ChatInputProps {
  examples: string[];
}

export function ChatInput({ examples }: ChatInputProps) {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [partial, setPartial] = useState("");
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (prompt.trim().length < 5) {
      setError("Tell us a little more about your trip (at least a few words).");
      return;
    }
    setError(null);
    setStreaming(true);
    setPartial("");
    setStatus(undefined);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok || !res.body) {
        const msg = await safeReadError(res);
        setError(msg);
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const block of events) {
          const evMatch = block.match(/^event: (.+)$/m);
          const dataMatch = block.match(/^data: (.+)$/m);
          if (!evMatch || !dataMatch) continue;
          const ev = evMatch[1];
          let data: unknown;
          try {
            data = JSON.parse(dataMatch[1]);
          } catch {
            continue;
          }
          if (ev === "delta") {
            const d = data as { partial?: string };
            if (typeof d.partial === "string") {
              assembled += d.partial;
              setPartial(extractRecentField(assembled));
            }
          } else if (ev === "status") {
            const d = data as { message?: string };
            if (d.message) setStatus(d.message);
          } else if (ev === "pricing") {
            const d = data as { changed?: number };
            if (d.changed) setStatus(`Priced ${d.changed} flight${d.changed > 1 ? "s" : ""} with live airline data…`);
          } else if (ev === "done") {
            const d = data as { id?: string };
            if (d.id) {
              router.push(`/plan/${d.id}`);
              return;
            }
          } else if (ev === "error") {
            const d = data as { message?: string };
            setError(d.message ?? "Something went wrong.");
            setStreaming(false);
            return;
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error.");
      setStreaming(false);
    }
  }

  if (streaming) {
    return <StreamingPlaceholder partial={partial} status={status} />;
  }

  return (
    <div>
      <div className="rounded-2xl bg-[var(--bg-soft)] border border-white/10 p-2 shadow-2xl shadow-black/40">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void submit();
            }
          }}
          placeholder="e.g. Two weeks in Vietnam in November, street food and motorbike-friendly, mid budget"
          className="w-full bg-transparent outline-none resize-none p-4 text-base placeholder:text-[var(--fg-muted)] min-h-[120px]"
        />
        <div className="flex items-center justify-between p-2">
          <div className="text-xs text-[var(--fg-muted)]">⌘/Ctrl + Enter to send</div>
          <button
            onClick={() => void submit()}
            className="bg-[var(--accent)] hover:brightness-110 text-black font-semibold px-5 py-2 rounded-xl transition"
          >
            Plan my trip →
          </button>
        </div>
      </div>

      {error && <div className="mt-3 text-sm text-red-300">{error}</div>}

      <div className="mt-6">
        <div className="text-xs uppercase tracking-widest text-[var(--fg-muted)] mb-2">Try one</div>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button
              key={ex}
              onClick={() => setPrompt(ex)}
              className="text-left text-sm bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 py-2 transition"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

async function safeReadError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error ?? `Request failed (${res.status}).`;
  } catch {
    return `Request failed (${res.status}).`;
  }
}

function extractRecentField(buf: string): string {
  const fields = ["title", "destination", "summary"];
  let last = "";
  for (const f of fields) {
    const re = new RegExp(`"${f}"\\s*:\\s*"([^"]{1,80})"`, "g");
    let m: RegExpExecArray | null;
    while ((m = re.exec(buf)) !== null) {
      last = m[1];
    }
  }
  return last;
}
