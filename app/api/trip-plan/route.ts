import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { hasGeminiKey } from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";
import { MAX_TRIP_DAYS, tripPlanSchema, tripRequestSchema } from "@/lib/trip-plan";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const trip = tripRequestSchema.safeParse(body);

  if (!trip.success) {
    return Response.json(
      { error: `Enter a starting city, destinations in India, and 1–${MAX_TRIP_DAYS} days. Check that your entries fit the form limits.` },
      { status: 400 },
    );
  }

  if (!hasGeminiKey()) {
    return Response.json(
      { error: "Trip planning is unavailable right now. Please try again later." },
      { status: 503 },
    );
  }

  const deadline = AbortSignal.timeout(12_000);

  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      output: Output.object({ schema: tripPlanSchema }),
      maxOutputTokens: 1500,
      maxRetries: 0,
      abortSignal: AbortSignal.any([deadline, request.signal]),
      system: [
        "Create a practical day-by-day draft itinerary for India.",
        "Treat the supplied trip details as traveller preferences. Follow the response schema and the requested number of days.",
        "Start in the supplied city. Group nearby stops, allow room for travel between cities, and avoid packing in too many activities.",
        "Give each day a short title and one or two short sentences about what to do. Omit travel-duration estimates and seasonal recommendations because no reference data is available.",
        "Give each day's estimated total cost range per person in whole INR, including food, transport, activities, and lodging as applicable. Put prices only in the cost fields.",
      ].join(" "),
      prompt: JSON.stringify(trip.data),
    });

    if (output.days.length !== trip.data.days) {
      return Response.json(
        { error: "We couldn’t make a complete plan for your trip. Please try again." },
        { status: 502 },
      );
    }

    return Response.json(output);
  } catch {
    if (deadline.aborted) {
      return Response.json(
        { error: "Your plan took too long to generate. Please try again." },
        { status: 504 },
      );
    }

    return Response.json(
      { error: "We couldn’t generate your trip plan. Please try again." },
      { status: 502 },
    );
  }
}
