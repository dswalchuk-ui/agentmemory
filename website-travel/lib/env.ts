import { z } from "zod";

const schema = z.object({
  ANTHROPIC_API_KEY: z.string().optional().default(""),
  YOUTUBE_API_KEY: z.string().optional().default(""),
  AGENTMEMORY_URL: z.string().url().optional().default("http://localhost:3111"),
  AGENTMEMORY_ENABLED: z.string().optional().default("false"),
});

const parsed = schema.parse({
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY,
  AGENTMEMORY_URL: process.env.AGENTMEMORY_URL,
  AGENTMEMORY_ENABLED: process.env.AGENTMEMORY_ENABLED,
});

export const env = {
  anthropicApiKey: parsed.ANTHROPIC_API_KEY,
  youtubeApiKey: parsed.YOUTUBE_API_KEY,
  agentmemoryUrl: parsed.AGENTMEMORY_URL,
  agentmemoryEnabled: parsed.AGENTMEMORY_ENABLED === "true",
};

export function requireAnthropicKey(): string {
  if (!env.anthropicApiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Copy .env.local.example to .env.local and fill it in.",
    );
  }
  return env.anthropicApiKey;
}
