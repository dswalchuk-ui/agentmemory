import { env } from "@/lib/env";

interface CachedToken {
  token: string;
  expiresAt: number;
}

let cached: CachedToken | null = null;

function baseUrl(): string {
  return env.amadeusEnv === "production"
    ? "https://api.amadeus.com"
    : "https://test.api.amadeus.com";
}

async function getAccessToken(): Promise<string | null> {
  if (!env.amadeusEnabled) return null;
  const now = Date.now();
  if (cached && cached.expiresAt > now + 30_000) return cached.token;

  try {
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env.amadeusClientId,
      client_secret: env.amadeusClientSecret,
    });
    const res = await fetch(`${baseUrl()}/v1/security/oauth2/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) return null;
    cached = {
      token: data.access_token,
      expiresAt: now + (data.expires_in ?? 1700) * 1000,
    };
    return cached.token;
  } catch {
    return null;
  }
}

export interface FlightPrice {
  priceUsd: number;
  provider?: string;
}

export async function priceFlight(opts: {
  origin: string;
  destination: string;
  departureDate: string;
  adults: number;
}): Promise<FlightPrice | null> {
  const token = await getAccessToken();
  if (!token) return null;

  const date = normalizeDate(opts.departureDate);
  if (!date) return null;

  try {
    const url = new URL(`${baseUrl()}/v2/shopping/flight-offers`);
    url.searchParams.set("originLocationCode", opts.origin.toUpperCase());
    url.searchParams.set("destinationLocationCode", opts.destination.toUpperCase());
    url.searchParams.set("departureDate", date);
    url.searchParams.set("adults", String(Math.max(1, Math.min(9, opts.adults))));
    url.searchParams.set("currencyCode", "USD");
    url.searchParams.set("max", "5");

    const res = await fetch(url, {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      data?: Array<{
        price?: { total?: string; grandTotal?: string };
        validatingAirlineCodes?: string[];
      }>;
    };
    const offer = data.data?.[0];
    if (!offer) return null;

    const raw = offer.price?.grandTotal ?? offer.price?.total;
    const priceUsd = raw ? Number(raw) : NaN;
    if (!Number.isFinite(priceUsd) || priceUsd <= 0) return null;

    return {
      priceUsd: Math.round(priceUsd),
      provider: offer.validatingAirlineCodes?.[0],
    };
  } catch {
    return null;
  }
}

function normalizeDate(iso: string): string | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const yyyy = m[1];
  const mm = m[2];
  const dd = m[3];
  const today = new Date();
  const candidate = new Date(`${yyyy}-${mm}-${dd}T00:00:00Z`);
  if (Number.isNaN(candidate.getTime())) return null;
  // Amadeus rejects past dates; bump to 60 days out if it's in the past.
  if (candidate.getTime() < today.getTime()) {
    const future = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000);
    const y = future.getUTCFullYear();
    const mo = String(future.getUTCMonth() + 1).padStart(2, "0");
    const d = String(future.getUTCDate()).padStart(2, "0");
    return `${y}-${mo}-${d}`;
  }
  return `${yyyy}-${mm}-${dd}`;
}
