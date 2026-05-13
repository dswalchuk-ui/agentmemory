import { z } from "zod";

const schema = z.object({
  ANTHROPIC_API_KEY: z.string().optional().default(""),
  YOUTUBE_API_KEY: z.string().optional().default(""),
  AGENTMEMORY_URL: z.string().url().optional().default("http://localhost:3111"),
  AGENTMEMORY_ENABLED: z.string().optional().default("false"),
  AMADEUS_CLIENT_ID: z.string().optional().default(""),
  AMADEUS_CLIENT_SECRET: z.string().optional().default(""),
  AMADEUS_ENV: z.enum(["test", "production"]).optional().default("test"),
});

const parsed = schema.parse({
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY,
  AGENTMEMORY_URL: process.env.AGENTMEMORY_URL,
  AGENTMEMORY_ENABLED: process.env.AGENTMEMORY_ENABLED,
  AMADEUS_CLIENT_ID: process.env.AMADEUS_CLIENT_ID,
  AMADEUS_CLIENT_SECRET: process.env.AMADEUS_CLIENT_SECRET,
  AMADEUS_ENV: process.env.AMADEUS_ENV,
});

export const env = {
  anthropicApiKey: parsed.ANTHROPIC_API_KEY,
  youtubeApiKey: parsed.YOUTUBE_API_KEY,
  agentmemoryUrl: parsed.AGENTMEMORY_URL,
  agentmemoryEnabled: parsed.AGENTMEMORY_ENABLED === "true",
  amadeusClientId: parsed.AMADEUS_CLIENT_ID,
  amadeusClientSecret: parsed.AMADEUS_CLIENT_SECRET,
  amadeusEnv: parsed.AMADEUS_ENV,
  amadeusEnabled: Boolean(parsed.AMADEUS_CLIENT_ID && parsed.AMADEUS_CLIENT_SECRET),
};

export function requireAnthropicKey(): string {
  if (!env.anthropicApiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Copy .env.example to .env.local and fill it in.",
    );
  }
  return env.anthropicApiKey;
}
