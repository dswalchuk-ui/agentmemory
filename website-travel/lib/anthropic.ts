import Anthropic from "@anthropic-ai/sdk";
import { requireAnthropicKey } from "@/lib/env";

export const MODELS = {
  itinerary: "claude-opus-4-7",
  followup: "claude-sonnet-4-6",
} as const;

let cached: Anthropic | null = null;

export function getClient(): Anthropic {
  if (cached) return cached;
  cached = new Anthropic({ apiKey: requireAnthropicKey() });
  return cached;
}
