import { z } from "zod";
import type { TripRequest } from "@/lib/trip-plan";
import { readReferenceData, tripDestinations } from "./reference-data";

const months = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];
const monthNames = months.join("|");
const statedMonthPattern = new RegExp(
  `\\b(?:in|during)\\s+(${monthNames})\\b|\\b(${monthNames})\\s+\\d{4}\\b|^(${monthNames})$`,
  "gi",
);

const monthSchema = z.number().int().min(1).max(12);
const seasonalNoteSchema = z.object({
  destination: z.string().trim().min(1),
  note: z.string().trim().min(1),
});
const referenceSchema = z.array(seasonalNoteSchema.extend({ month: monthSchema }));

const seasonReportSchema = z.object({
  month: monthSchema.nullable(),
  notes: z.array(seasonalNoteSchema),
  missingDestinations: z.array(z.string()),
});
export type SeasonReport = z.infer<typeof seasonReportSchema>;

export async function runSeasonAgent(trip: TripRequest, signal: AbortSignal): Promise<SeasonReport> {
  signal.throwIfAborted();
  const destinations = tripDestinations(trip.destinations);
  const dates = [...(trip.preferences ?? "").matchAll(statedMonthPattern)];
  const statedMonths = new Set(dates.map((match) => (match[1] ?? match[2] ?? match[3]).toLowerCase()));
  const [statedMonth] = statedMonths;
  if (statedMonths.size !== 1) {
    return seasonReportSchema.parse({ month: null, notes: [], missingDestinations: destinations });
  }

  const month = months.indexOf(statedMonth) + 1;
  const records = await readReferenceData("india-seasons.json", referenceSchema, signal) ?? [];
  const notes: SeasonReport["notes"] = [];
  const missingDestinations: string[] = [];
  for (const destination of destinations) {
    const record = records.find((entry) =>
      entry.month === month && entry.destination.toLowerCase() === destination.toLowerCase(),
    );
    if (record) {
      notes.push({ destination, note: record.note });
    } else {
      missingDestinations.push(destination);
    }
  }
  return seasonReportSchema.parse({ month, notes, missingDestinations });
}
