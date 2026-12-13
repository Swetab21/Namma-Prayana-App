import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import { GEMINI_MODEL } from "@/lib/model";
import type { TripRequest } from "@/lib/trip-plan";

const estimateRangeSchema = z
  .object({
    minInr: z.number().int().nonnegative(),
    maxInr: z.number().int().nonnegative(),
  })
  .refine(({ minInr, maxInr }) => minInr <= maxInr);

const budgetReportSchema = z.object({
  dailyWithLodging: estimateRangeSchema,
  dailyWithoutLodging: estimateRangeSchema,
  assumptions: z.array(z.string().trim().min(1).max(160)).max(4),
});
export type BudgetReport = z.infer<typeof budgetReportSchema>;

export async function runBudgetAgent(trip: TripRequest, abortSignal: AbortSignal): Promise<BudgetReport> {
  const { output } = await generateText({
    model: google(GEMINI_MODEL),
    output: Output.object({ schema: budgetReportSchema }),
    maxOutputTokens: 650,
    maxRetries: 0,
    abortSignal,
    system: [
      "Estimate rough per-person daily costs for the trip in whole Indian rupees.",
      "Give ranges for days with and without an overnight stay. Include food, transport, and activities in both ranges.",
      "Account for group size, children, seniors, preferences, and hotel category. Include shared costs on a per-person basis.",
      "State the key assumptions briefly. These are planning estimates, with no live prices or guaranteed discounts.",
    ].join(" "),
    prompt: JSON.stringify(trip),
  });
  return output;
}
