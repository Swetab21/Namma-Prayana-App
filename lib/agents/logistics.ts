import { z } from "zod";
import type { TripRequest } from "@/lib/trip-plan";
import { readReferenceData, tripDestinations } from "./reference-data";

const placeSchema = z.string().trim().min(1);
const travelOptionSchema = z.object({
  mode: z.string().trim().min(1),
  minutes: z.number().int().positive(),
});

const legSchema = z.object({ from: placeSchema, to: placeSchema });
const referenceSchema = z.array(legSchema.extend(travelOptionSchema.shape));
const logisticsReportSchema = z.object({
  legs: z.array(legSchema.extend({ options: z.array(travelOptionSchema) })),
});
export type LogisticsReport = z.infer<typeof logisticsReportSchema>;

export async function runLogisticsAgent(trip: TripRequest, signal: AbortSignal): Promise<LogisticsReport> {
  const stops = [trip.startCity, ...tripDestinations(trip.destinations)];
  const records = await readReferenceData("india-travel-times.json", referenceSchema, signal) ?? [];
  const legs: LogisticsReport["legs"] = [];
  for (let index = 1; index < stops.length; index++) {
    const from = stops[index - 1];
    const to = stops[index];
    if (from.toLowerCase() === to.toLowerCase()) continue;

    const options = records
      .filter((entry) => entry.from.toLowerCase() === from.toLowerCase() && entry.to.toLowerCase() === to.toLowerCase())
      .map(({ mode, minutes }) => ({ mode, minutes }));
    legs.push({ from, to, options });
  }
  return logisticsReportSchema.parse({ legs });
}
