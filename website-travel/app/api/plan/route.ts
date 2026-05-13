import { NextRequest } from "next/server";
import { getClient, MODELS } from "@/lib/anthropic";
import { ITINERARY_TOOL } from "@/lib/itinerary-tool";
import { SYSTEM_PROMPT } from "@/lib/system-prompt";
import { ItinerarySchema, PlanRequestSchema, type Itinerary } from "@/lib/schemas";
import { saveItinerary } from "@/lib/store";
import { shortId } from "@/lib/id";
import { priceFlight } from "@/lib/amadeus";
import { env } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const parsed = PlanRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(400, parsed.error.issues.map((i) => i.message).join("; "));
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const sse = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      try {
        const client = getClient();
        const msg = client.messages.stream({
          model: MODELS.itinerary,
          max_tokens: 8000,
          system: SYSTEM_PROMPT,
          tools: [ITINERARY_TOOL],
          tool_choice: { type: "tool", name: ITINERARY_TOOL.name },
          messages: [{ role: "user", content: parsed.data.prompt }],
        });

        msg.on("streamEvent", (event) => {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "input_json_delta"
          ) {
            sse("delta", { partial: event.delta.partial_json });
          }
        });

        const final = await msg.finalMessage();
        const toolUse = final.content.find((b) => b.type === "tool_use");
        if (!toolUse || toolUse.type !== "tool_use") {
          throw new Error("Model did not call emit_itinerary tool");
        }

        const raw = toolUse.input as Record<string, unknown>;
        const id = shortId();
        const withId = { ...raw, id, currency: "USD" } as Record<string, unknown>;

        let itinerary = parseOrCoerce(withId);

        if (env.amadeusEnabled) {
          sse("status", { message: "Pricing flights with real airlines…" });
          const result = await enrichFlights(itinerary);
          if (result.changedCount > 0) {
            itinerary = recomputeTotals(result.itinerary);
            sse("pricing", { changed: result.changedCount, source: "amadeus" });
          }
        }

        saveItinerary(itinerary);
        sse("done", { id: itinerary.id });
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        sse("error", { message });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}

function jsonError(status: number, message: string): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function parseOrCoerce(withId: Record<string, unknown>): Itinerary {
  const direct = ItinerarySchema.safeParse(withId);
  if (direct.success) return direct.data;
  const retry = ItinerarySchema.safeParse(coerceTotals(withId));
  if (!retry.success) {
    throw new Error(
      `Itinerary failed schema validation: ${retry.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ")}`,
    );
  }
  return retry.data;
}

async function enrichFlights(it: Itinerary): Promise<{ itinerary: Itinerary; changedCount: number }> {
  const tasks: Promise<boolean>[] = [];
  const next: Itinerary = {
    ...it,
    days: it.days.map((d) => ({ ...d, transport: d.transport.map((t) => ({ ...t })) })),
  };

  for (const day of next.days) {
    for (const t of day.transport) {
      if (t.kind !== "flight" || !t.originIata || !t.destinationIata || !t.departIso) continue;
      tasks.push(
        priceFlight({
          origin: t.originIata,
          destination: t.destinationIata,
          departureDate: t.departIso,
          adults: next.travelers,
        }).then((result) => {
          if (!result) return false;
          t.price = { amountUsd: result.priceUsd, note: "Live price via Amadeus" };
          t.pricingSource = "amadeus";
          if (result.provider) t.provider = result.provider;
          return true;
        }),
      );
    }
  }

  const results = await Promise.all(tasks);
  const changedCount = results.filter(Boolean).length;
  return { itinerary: next, changedCount };
}

function recomputeTotals(it: Itinerary): Itinerary {
  let lodging = 0;
  let activities = 0;
  let transport = 0;
  for (const d of it.days) {
    for (const a of d.activities) activities += a.price.amountUsd;
    for (const t of d.transport) transport += t.price.amountUsd;
    if (d.lodging) lodging += d.lodging.price.amountUsd;
  }
  return {
    ...it,
    totals: {
      lodging: round(lodging),
      activities: round(activities),
      transport: round(transport),
      grand: round(lodging + activities + transport),
    },
  };
}

function coerceTotals(raw: Record<string, unknown>): Record<string, unknown> {
  const days = Array.isArray(raw.days) ? (raw.days as Array<Record<string, unknown>>) : [];
  let lodging = 0;
  let activities = 0;
  let transport = 0;
  for (const d of days) {
    const acts = Array.isArray(d.activities) ? (d.activities as Array<Record<string, unknown>>) : [];
    for (const a of acts) {
      const p = a.price as { amountUsd?: number } | undefined;
      activities += Number(p?.amountUsd ?? 0);
    }
    const trs = Array.isArray(d.transport) ? (d.transport as Array<Record<string, unknown>>) : [];
    for (const t of trs) {
      const p = t.price as { amountUsd?: number } | undefined;
      transport += Number(p?.amountUsd ?? 0);
    }
    if (d.lodging) {
      const p = (d.lodging as { price?: { amountUsd?: number } }).price;
      lodging += Number(p?.amountUsd ?? 0);
    }
  }
  return {
    ...raw,
    totals: {
      lodging: round(lodging),
      activities: round(activities),
      transport: round(transport),
      grand: round(lodging + activities + transport),
    },
  };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
