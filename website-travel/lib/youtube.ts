import { env } from "@/lib/env";

const NOCOOKIE = "https://www.youtube-nocookie.com";

export async function buildEmbedUrl(query: string): Promise<string> {
  const q = query.trim();
  if (!q) return fallbackEmbed("travel destination");

  if (env.youtubeApiKey) {
    const videoId = await searchVideoId(q, env.youtubeApiKey);
    if (videoId) return `${NOCOOKIE}/embed/${videoId}?rel=0&modestbranding=1`;
  }
  return fallbackEmbed(q);
}

function fallbackEmbed(q: string): string {
  return `${NOCOOKIE}/embed?listType=search&list=${encodeURIComponent(q)}`;
}

async function searchVideoId(q: string, key: string): Promise<string | null> {
  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&safeSearch=moderate&q=${encodeURIComponent(q)}&key=${key}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const data = (await res.json()) as { items?: Array<{ id?: { videoId?: string } }> };
    return data.items?.[0]?.id?.videoId ?? null;
  } catch {
    return null;
  }
}
