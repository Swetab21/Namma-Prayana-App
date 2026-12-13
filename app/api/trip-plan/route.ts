import { runBudgetAgent } from "@/lib/agents/budget";
import { composeItinerary } from "@/lib/agents/composer";
import { runCultureAgent } from "@/lib/agents/culture";
import { runLogisticsAgent } from "@/lib/agents/logistics";
import { runSeasonAgent } from "@/lib/agents/season";
import { hasGeminiKey } from "@/lib/gemini-errors";
import { tripRequestError, tripRequestSchema } from "@/lib/trip-plan";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const trip = tripRequestSchema.safeParse(body);

  if (!trip.success) {
    return Response.json({ error: tripRequestError(trip.error) }, { status: 400 });
  }

  if (!hasGeminiKey()) {
    return Response.json(
      { error: "Trip planning is unavailable right now. Please try again later." },
      { status: 503 },
    );
  }

  const deadline = AbortSignal.timeout(12_000);
  const controller = new AbortController();
  const signal = AbortSignal.any([deadline, request.signal, controller.signal]);

  try {
    const [season, logistics, budget, culture] = await Promise.all([
      runSeasonAgent(trip.data, signal),
      runLogisticsAgent(trip.data, signal),
      runBudgetAgent(trip.data, signal),
      runCultureAgent(trip.data, signal),
    ]);
    const itinerary = await composeItinerary(trip.data, { season, logistics, budget, culture }, signal);

    if (itinerary.days.length !== trip.data.days) {
      return Response.json(
        { error: "We couldn’t make a complete plan for your trip. Please try again." },
        { status: 502 },
      );
    }

    return Response.json(itinerary);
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
  } finally {
    controller.abort();
  }
}
