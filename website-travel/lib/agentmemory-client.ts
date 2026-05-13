import { env } from "@/lib/env";

export async function rememberPreference(key: string, value: unknown): Promise<void> {
  if (!env.agentmemoryEnabled) return;
  try {
    await fetch(`${env.agentmemoryUrl}/agentmemory/observe`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "travel_pref", key, value }),
      signal: AbortSignal.timeout(2000),
    });
  } catch {
    // best-effort only
  }
}
