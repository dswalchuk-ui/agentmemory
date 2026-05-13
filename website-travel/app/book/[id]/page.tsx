import { notFound } from "next/navigation";
import { getItinerary } from "@/lib/store";
import { ConfirmationCard } from "@/components/ConfirmationCard";

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const it = getItinerary(id);
  if (!it) notFound();
  return (
    <main className="min-h-screen bg-[var(--bg)] flex items-center justify-center px-6 py-16">
      <ConfirmationCard itinerary={it} />
    </main>
  );
}
