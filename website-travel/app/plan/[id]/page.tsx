import { notFound } from "next/navigation";
import Link from "next/link";
import { getItinerary } from "@/lib/store";
import { ItineraryDayCard } from "@/components/ItineraryDayCard";
import { PriceSummary } from "@/components/PriceSummary";

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const it = getItinerary(id);
  if (!it) notFound();

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <header className="sticky top-0 z-10 backdrop-blur bg-[rgba(11,16,32,0.85)] border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-sm text-[var(--accent-2)] hover:underline">
            ← New trip
          </Link>
          <div className="text-xs uppercase tracking-widest text-[var(--fg-muted)]">
            {it.travelers} travelers · {it.budgetTier} budget
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10">
        <section>
          <h1 className="text-3xl sm:text-4xl font-semibold mb-2">{it.title}</h1>
          {(it.startDateIso || it.endDateIso) && (
            <p className="text-[var(--fg-muted)] mb-8">
              {it.startDateIso ?? "TBD"} → {it.endDateIso ?? "TBD"}
            </p>
          )}
          <div className="space-y-8">
            {it.days.map((day) => (
              <ItineraryDayCard key={day.dayNumber} day={day} />
            ))}
          </div>
        </section>
        <aside>
          <PriceSummary itinerary={it} />
        </aside>
      </div>
    </main>
  );
}
