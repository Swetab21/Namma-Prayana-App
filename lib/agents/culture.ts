import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import { GEMINI_MODEL } from "@/lib/model";
import type { TripRequest } from "@/lib/trip-plan";

const cultureReportSchema = z.object({
  suggestions: z
    .array(
      z.object({
        destination: z.string().trim().min(1).max(80),
        activity: z.string().trim().min(1).max(140),
        etiquette: z.string().trim().min(1).max(120).nullable(),
      }),
    )
    .max(8),
});
export type CultureReport = z.infer<typeof cultureReportSchema>;

export async function runCultureAgent(trip: TripRequest, abortSignal: AbortSignal): Promise<CultureReport> {
  const { output } = await generateText({
    model: google(GEMINI_MODEL),
    output: Output.object({ schema: cultureReportSchema }),
    maxOutputTokens: 1100,
    maxRetries: 0,
    abortSignal,
    system: [
      "Suggest a short list of cultural activities at the traveller's requested destinations in India.",
      "Match the activities to the traveller's interests and group needs. Use the requested trip length to keep the list manageable.",
      "Include a brief etiquette note only when relevant and known, otherwise use null.",
      "Omit uncertain activities, opening hours, prices, seasonal recommendations, and travel durations.",
    ].join(" "),
    prompt: JSON.stringify(trip),
  });
  return output;
}
