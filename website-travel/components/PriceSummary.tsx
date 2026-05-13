import Link from "next/link";
import type { Itinerary } from "@/lib/schemas";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function PriceSummary({ itinerary }: { itinerary: Itinerary }) {
  return (
    <div className="lg:sticky lg:top-24 rounded-2xl bg-[var(--bg-soft)] border border-white/10 p-6">
      <div className="text-xs uppercase tracking-widest text-[var(--fg-muted)] mb-3">
        Package total
      </div>
      <div className="text-3xl font-semibold tabular-nums mb-1">
        {usd.format(itinerary.totals.grand)}
      </div>
      <div className="text-xs text-[var(--fg-muted)] mb-5">
        for {itinerary.travelers} traveler{itinerary.travelers > 1 ? "s" : ""} · all-in
      </div>

      <ul className="text-sm space-y-2 mb-6">
        <Row label="Lodging" amount={itinerary.totals.lodging} />
        <Row label="Activities" amount={itinerary.totals.activities} />
        <Row label="Transport" amount={itinerary.totals.transport} />
      </ul>

      <Link
        href={`/book/${itinerary.id}`}
        className="block w-full text-center bg-[var(--accent)] hover:brightness-110 text-black font-semibold px-5 py-3 rounded-xl transition"
      >
        Book this trip →
      </Link>
      <div className="mt-3 text-[10px] text-center text-[var(--fg-muted)]">
        Prototype — no payment is taken.
      </div>
    </div>
  );
}

function Row({ label, amount }: { label: string; amount: number }) {
  return (
    <li className="flex justify-between">
      <span className="text-[var(--fg-muted)]">{label}</span>
      <span className="tabular-nums">{usd.format(amount)}</span>
    </li>
  );
}
