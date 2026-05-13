import { VideoEmbed } from "@/components/VideoEmbed";
import { LineItem } from "@/components/LineItem";
import type { Day } from "@/lib/schemas";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function ItineraryDayCard({ day }: { day: Day }) {
  const daySubtotal =
    day.activities.reduce((s, a) => s + a.price.amountUsd, 0) +
    day.transport.reduce((s, t) => s + t.price.amountUsd, 0) +
    (day.lodging ? day.lodging.price.amountUsd : 0);

  return (
    <article className="rounded-2xl bg-[var(--bg-soft)] border border-white/10 p-6">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="text-xl font-semibold">
          Day {day.dayNumber} · {day.destination}
        </h2>
        {day.dateIso && <div className="text-xs text-[var(--fg-muted)]">{day.dateIso}</div>}
      </div>
      <p className="text-[var(--fg-muted)] mb-4">{day.summary}</p>

      <div className="mb-5">
        <VideoEmbed query={day.videoQuery} />
      </div>

      {day.transport.length > 0 && (
        <Section title="Transport">
          {day.transport.map((t, i) => (
            <LineItem
              key={i}
              icon={iconFor(t.kind)}
              title={`${cap(t.kind)} · ${t.from} → ${t.to}`}
              subtitle={[t.provider, t.departIso].filter(Boolean).join(" · ") || undefined}
              priceUsd={t.price.amountUsd}
              badge={t.pricingSource === "amadeus" ? "Live" : undefined}
            />
          ))}
        </Section>
      )}

      {day.activities.length > 0 && (
        <Section title="Activities">
          {day.activities.map((a, i) => (
            <LineItem
              key={i}
              icon="✨"
              title={a.title}
              subtitle={a.description}
              priceUsd={a.price.amountUsd}
            />
          ))}
        </Section>
      )}

      {day.lodging && (
        <Section title="Stay">
          <LineItem
            icon="🏨"
            title={`${day.lodging.name} · ${day.lodging.area}`}
            subtitle={`${day.lodging.nights} night${day.lodging.nights > 1 ? "s" : ""}`}
            priceUsd={day.lodging.price.amountUsd}
          />
        </Section>
      )}

      <div className="mt-4 pt-4 border-t border-white/10 flex justify-between text-sm">
        <span className="text-[var(--fg-muted)]">Day total</span>
        <span className="font-semibold tabular-nums">{usd.format(daySubtotal)}</span>
      </div>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <div className="text-xs uppercase tracking-widest text-[var(--fg-muted)] mb-1">{title}</div>
      <div>{children}</div>
    </div>
  );
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function iconFor(kind: string): string {
  switch (kind) {
    case "flight":
      return "✈️";
    case "train":
      return "🚆";
    case "car":
      return "🚗";
    case "ferry":
      return "⛴️";
    default:
      return "🚐";
  }
}
