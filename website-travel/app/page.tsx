import { ChatInput } from "@/components/ChatInput";

const EXAMPLES = [
  "10 days in Japan in April for two foodies who love temples — mid budget",
  "Honeymoon week in Santorini and Mykonos, high budget",
  "Family of four, 6 days in Costa Rica with kids 8 and 10 — wildlife and beaches",
  "Solo trip, long weekend in Lisbon focused on music and pastéis",
];

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 bg-gradient-to-b from-[#0b1020] via-[#121833] to-[#1a1f4a]">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <div className="inline-block text-xs uppercase tracking-widest text-[var(--accent-2)] mb-3">
            Voyager
          </div>
          <h1 className="text-4xl sm:text-5xl font-semibold leading-tight">
            Type your trip.
            <br />
            <span className="text-[var(--accent)]">We build the package.</span>
          </h1>
          <p className="mt-4 text-[var(--fg-muted)]">
            Describe your dream vacation. Our AI plans the days, books the vibe, and pulls a video reel of every stop.
          </p>
        </div>

        <ChatInput examples={EXAMPLES} />
      </div>
      <footer className="mt-16 text-xs text-[var(--fg-muted)]">
        Prototype · mock prices · no real booking
      </footer>
    </main>
  );
}
