import { NextRequest } from "next/server";
import { buildEmbedUrl } from "@/lib/youtube";

export const runtime = "nodejs";

export async function GET(req: NextRequest): Promise<Response> {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  if (q.length < 2 || q.length > 200) {
    return new Response(JSON.stringify({ error: "q must be 2-200 chars" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }
  const embedUrl = await buildEmbedUrl(q);
  return new Response(JSON.stringify({ embedUrl }), {
    headers: {
      "content-type": "application/json",
      "cache-control": "public, max-age=3600",
    },
  });
}
