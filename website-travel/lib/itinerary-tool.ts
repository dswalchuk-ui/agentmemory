import type Anthropic from "@anthropic-ai/sdk";

const priceProps = {
  amountUsd: { type: "number", minimum: 0 },
  note: { type: "string" },
} as const;

const transportProps = {
  kind: { type: "string", enum: ["flight", "train", "car", "ferry", "transfer"] },
  from: { type: "string" },
  to: { type: "string" },
  provider: { type: "string" },
  departIso: { type: "string", description: "ISO-8601 date-time (or just date) of departure. Required if this is a flight, so we can price it." },
  arriveIso: { type: "string" },
  originIata: { type: "string", minLength: 3, maxLength: 3, description: "3-letter IATA airport code for the origin (e.g. 'JFK'). Required if kind is 'flight'." },
  destinationIata: { type: "string", minLength: 3, maxLength: 3, description: "3-letter IATA airport code for the destination (e.g. 'HND'). Required if kind is 'flight'." },
  price: { type: "object", properties: priceProps, required: ["amountUsd"] },
} as const;

const lodgingProps = {
  name: { type: "string" },
  area: { type: "string" },
  nights: { type: "integer", minimum: 1 },
  checkInIso: { type: "string" },
  checkOutIso: { type: "string" },
  price: { type: "object", properties: priceProps, required: ["amountUsd"] },
} as const;

const activityProps = {
  title: { type: "string" },
  description: { type: "string" },
  startTime: { type: "string" },
  durationHrs: { type: "number", exclusiveMinimum: 0 },
  price: { type: "object", properties: priceProps, required: ["amountUsd"] },
} as const;

const dayProps = {
  dayNumber: { type: "integer", minimum: 1 },
  dateIso: { type: "string" },
  destination: { type: "string" },
  summary: { type: "string" },
  videoQuery: {
    type: "string",
    description: "A concrete YouTube search query about this destination/day (e.g. 'Kyoto Fushimi Inari walkthrough').",
  },
  activities: {
    type: "array",
    items: { type: "object", properties: activityProps, required: ["title", "description", "price"] },
  },
  lodging: { type: "object", properties: lodgingProps, required: ["name", "area", "nights", "price"] },
  transport: {
    type: "array",
    items: { type: "object", properties: transportProps, required: ["kind", "from", "to", "price"] },
  },
} as const;

export const ITINERARY_TOOL: Anthropic.Tool = {
  name: "emit_itinerary",
  description:
    "Return a fully-formed travel itinerary for the user's vacation request. Call exactly once with realistic mock USD prices.",
  input_schema: {
    type: "object",
    properties: {
      id: { type: "string", description: "Unique itinerary id; the server overwrites this, but include any placeholder." },
      title: { type: "string", description: "Catchy human title like '10-Day Japan Foodie & Temples'." },
      travelers: { type: "integer", minimum: 1 },
      startDateIso: { type: "string" },
      endDateIso: { type: "string" },
      budgetTier: { type: "string", enum: ["low", "mid", "high"] },
      currency: { type: "string", enum: ["USD"] },
      days: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          properties: dayProps,
          required: ["dayNumber", "destination", "summary", "videoQuery", "activities", "transport"],
        },
      },
      totals: {
        type: "object",
        properties: {
          lodging: { type: "number", minimum: 0 },
          activities: { type: "number", minimum: 0 },
          transport: { type: "number", minimum: 0 },
          grand: { type: "number", minimum: 0 },
        },
        required: ["lodging", "activities", "transport", "grand"],
      },
    },
    required: ["id", "title", "travelers", "budgetTier", "currency", "days", "totals"],
  },
};
