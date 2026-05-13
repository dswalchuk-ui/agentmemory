import { z } from "zod";

export const PriceSchema = z.object({
  amountUsd: z.number().nonnegative(),
  note: z.string().optional(),
});

export const TransportSchema = z.object({
  kind: z.enum(["flight", "train", "car", "ferry", "transfer"]),
  from: z.string(),
  to: z.string(),
  provider: z.string().optional(),
  departIso: z.string().optional(),
  arriveIso: z.string().optional(),
  originIata: z.string().length(3).optional(),
  destinationIata: z.string().length(3).optional(),
  pricingSource: z.enum(["mock", "amadeus"]).optional().default("mock"),
  price: PriceSchema,
});

export const LodgingSchema = z.object({
  name: z.string(),
  area: z.string(),
  nights: z.number().int().positive(),
  checkInIso: z.string().optional(),
  checkOutIso: z.string().optional(),
  price: PriceSchema,
});

export const ActivitySchema = z.object({
  title: z.string(),
  description: z.string(),
  startTime: z.string().optional(),
  durationHrs: z.number().positive().optional(),
  price: PriceSchema,
});

export const DaySchema = z.object({
  dayNumber: z.number().int().positive(),
  dateIso: z.string().optional(),
  destination: z.string(),
  summary: z.string(),
  videoQuery: z.string(),
  activities: z.array(ActivitySchema),
  lodging: LodgingSchema.optional(),
  transport: z.array(TransportSchema),
});

export const ItineraryTotalsSchema = z.object({
  lodging: z.number().nonnegative(),
  activities: z.number().nonnegative(),
  transport: z.number().nonnegative(),
  grand: z.number().nonnegative(),
});

export const ItinerarySchema = z.object({
  id: z.string(),
  title: z.string(),
  travelers: z.number().int().positive(),
  startDateIso: z.string().optional(),
  endDateIso: z.string().optional(),
  budgetTier: z.enum(["low", "mid", "high"]),
  currency: z.literal("USD"),
  days: z.array(DaySchema).min(1),
  totals: ItineraryTotalsSchema,
});

export const PlanRequestSchema = z.object({
  prompt: z.string().min(5).max(2000),
});

export type Price = z.infer<typeof PriceSchema>;
export type Transport = z.infer<typeof TransportSchema>;
export type Lodging = z.infer<typeof LodgingSchema>;
export type Activity = z.infer<typeof ActivitySchema>;
export type Day = z.infer<typeof DaySchema>;
export type Itinerary = z.infer<typeof ItinerarySchema>;
export type PlanRequest = z.infer<typeof PlanRequestSchema>;
