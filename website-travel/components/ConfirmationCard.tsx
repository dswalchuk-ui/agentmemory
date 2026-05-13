import Link from "next/link";
import type { Itinerary } from "@/lib/schemas";
import { confirmationNumber } from "@/lib/id";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function ConfirmationCard({ itinerary }: { itinerary: Itinerary }) {
  const number = confirmationNumber();
  return (
    <div className="max-w-lg w-full rounded-2xl bg-[var(--bg-soft)] border border-white/10 p-8 text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h1 className="text-2xl font-semibold mb-1">You're booked!</h1>
      <p className="text-[var(--fg-muted)] mb-6">
        Confirmation <span className="font-mono text-[var(--accent-2)]">{number}</span>
      </p>

      <div className="text-left bg-black/20 rounded-xl p-4 mb-6">
        <div className="font-medium">{itinerary.title}</div>
        {(itinerary.startDateIso || itinerary.endDateIso) && (
          <div className="text-sm text-[var(--fg-muted)] mt-1">
            {itinerary.startDateIso ?? "TBD"} → {itinerary.endDateIso ?? "TBD"}
          </div>
        )}
        <div className="text-sm text-[var(--fg-muted)] mt-1">
          {itinerary.travelers} traveler{itinerary.travelers > 1 ? "s" : ""} ·{" "}
          {itinerary.days.length} days
        </div>
        <div className="mt-3 pt-3 border-t border-white/10 flex justify-between">
          <span className="text-[var(--fg-muted)] text-sm">Total paid</span>
          <span className="tabular-nums font-semibold">{usd.format(itinerary.totals.grand)}</span>
        </div>
      </div>

      <ul className="text-left text-sm text-[var(--fg-muted)] space-y-2 mb-6">
        <li>📩 We've emailed your full itinerary (pretend).</li>
        <li>🧳 We'll send a packing list two weeks out (pretend).</li>
        <li>💬 Reply any time to tweak the plan (pretend).</li>
      </ul>

      <div className="flex gap-3 justify-center">
        <Link
          href={`/plan/${itinerary.id}`}
          className="text-sm px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5"
        >
          ← Back to itinerary
        </Link>
        <Link
          href="/"
          className="text-sm px-4 py-2 rounded-xl bg-[var(--accent)] text-black font-semibold hover:brightness-110"
        >
          Plan another trip
        </Link>
      </div>
    </div>
  );
}
