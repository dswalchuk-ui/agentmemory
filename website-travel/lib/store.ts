import type { Itinerary } from "@/lib/schemas";

declare global {
  // Persist across Next.js dev hot reloads
  var __travelStore: Map<string, Itinerary> | undefined;
}

const store: Map<string, Itinerary> = globalThis.__travelStore ?? new Map();
if (!globalThis.__travelStore) globalThis.__travelStore = store;

export function saveItinerary(it: Itinerary): void {
  store.set(it.id, it);
}

export function getItinerary(id: string): Itinerary | undefined {
  return store.get(id);
}

export function listItineraries(): Itinerary[] {
  return Array.from(store.values());
}
