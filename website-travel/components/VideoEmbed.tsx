"use client";

import { useEffect, useState } from "react";

const cache = new Map<string, string>();

interface Props {
  query: string;
}

export function VideoEmbed({ query }: Props) {
  const [url, setUrl] = useState<string | null>(() => cache.get(query) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (url) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/youtube?q=${encodeURIComponent(query)}`);
        if (!res.ok) throw new Error(`youtube ${res.status}`);
        const data = (await res.json()) as { embedUrl?: string };
        if (!data.embedUrl) throw new Error("no embedUrl");
        if (cancelled) return;
        cache.set(query, data.embedUrl);
        setUrl(data.embedUrl);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [query, url]);

  if (failed) {
    return (
      <div className="aspect-video rounded-xl bg-white/5 flex items-center justify-center text-sm text-[var(--fg-muted)]">
        Couldn't load video for "{query}"
      </div>
    );
  }
  if (!url) {
    return <div className="aspect-video rounded-xl bg-white/5 animate-pulse" />;
  }
  return (
    <div className="aspect-video rounded-xl overflow-hidden border border-white/10">
      <iframe
        src={url}
        title={query}
        loading="lazy"
        allow="accelerometer; encrypted-media; picture-in-picture"
        allowFullScreen
        className="w-full h-full"
      />
    </div>
  );
}
