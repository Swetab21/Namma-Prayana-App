"use client";

import { useState, type SubmitEvent } from "react";
import { TripChat } from "@/components/trip-chat";
import {
  MAX_CITY_LENGTH,
  MAX_DESTINATIONS_LENGTH,
  MAX_PREFERENCES_LENGTH,
  MAX_TRIP_DAYS,
  tripPlanSchema,
  type TripPlan,
  type TripRequest,
} from "@/lib/trip-plan";

type PlannerState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done" }
  | { status: "error"; message: string; trip: TripRequest };

const formatInr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const inputClassName =
  "w-full rounded-lg border border-white/25 bg-slate-950/50 px-3 py-2 text-white placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";
const buttonClassName =
  "rounded-full bg-amber-300 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-wait disabled:opacity-70";

export function TripPlanner() {
  const [state, setState] = useState<PlannerState>({ status: "idle" });
  const [result, setResult] = useState<{ plan: TripPlan; version: number } | null>(null);
  const loading = state.status === "loading";

  async function planTrip(trip: TripRequest) {
    setState({ status: "loading" });
    const deadline = AbortSignal.timeout(14_000);
    const fallbackMessage = "We couldn’t generate your trip plan. Please try again.";

    try {
      const response = await fetch("/api/trip-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(trip),
        signal: deadline,
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : fallbackMessage;
        setState({ status: "error", message, trip });
        return;
      }

      const plan = tripPlanSchema.safeParse(data);
      if (!plan.success || plan.data.days.length !== trip.days) {
        setState({ status: "error", message: fallbackMessage, trip });
        return;
      }
      setResult((previous) => ({ plan: plan.data, version: (previous?.version ?? 0) + 1 }));
      setState({ status: "done" });
    } catch {
      setState({
        status: "error",
        message: deadline.aborted
          ? "Your plan took too long to load. Please try again."
          : fallbackMessage,
        trip,
      });
    }
  }

  function submitTrip(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void planTrip({
      startCity: String(fields.get("startCity") ?? ""),
      destinations: String(fields.get("destinations") ?? ""),
      days: Number(fields.get("days")),
      preferences: String(fields.get("preferences") ?? ""),
    });
  }

  return (
    <section aria-labelledby="trip-form-heading" className="mt-10 text-left">
      <form
        onSubmit={submitTrip}
        className="mx-auto max-w-xl rounded-2xl border border-white/15 bg-slate-950/55 p-5 sm:p-6"
      >
        <h2 id="trip-form-heading" className="mb-5 text-xl font-semibold">
          Plan your trip
        </h2>
        <fieldset disabled={loading} className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm">
            Starting city in India
            <input
              name="startCity"
              required
              maxLength={MAX_CITY_LENGTH}
              placeholder="Bengaluru"
              className={inputClassName}
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            Destinations in India
            <input
              name="destinations"
              required
              maxLength={MAX_DESTINATIONS_LENGTH}
              placeholder="Mysuru, Coorg"
              className={inputClassName}
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            Trip length (days)
            <select name="days" defaultValue="3" className={inputClassName}>
              {Array.from({ length: MAX_TRIP_DAYS }, (_, index) => (
                <option key={index + 1} value={index + 1} className="bg-slate-950">
                  {index + 1}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm sm:col-span-2">
            Preferences or budget (optional)
            <textarea
              name="preferences"
              rows={2}
              maxLength={MAX_PREFERENCES_LENGTH}
              placeholder="Local food, relaxed pace, ₹5,000 per person"
              className={inputClassName}
            />
          </label>
          <div className="sm:col-span-2">
            <button type="submit" className={buttonClassName}>
              Plan my trip
            </button>
          </div>
        </fieldset>
      </form>

      <p role="status" className="mx-auto mt-3 max-w-xl text-sm text-slate-200 empty:hidden">
        {loading && "Putting together your trip plan…"}
        {state.status === "done" && "Your trip plan is ready."}
      </p>

      {state.status === "error" && (
        <div className="mx-auto mt-4 max-w-xl rounded-xl border border-rose-300/40 bg-slate-950/75 p-4">
          <p role="alert" className="text-sm text-rose-100">{state.message}</p>
          <button
            type="button"
            className={`mt-3 ${buttonClassName}`}
            onClick={() => void planTrip(state.trip)}
          >
            Try again
          </button>
        </div>
      )}

      {result && (
        <div className="mx-auto mt-6 grid max-w-xl gap-6 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start">
          <section aria-labelledby="itinerary-heading" className="min-w-0">
            <h2 id="itinerary-heading" className="text-xl font-semibold">Your itinerary</h2>
            <ol role="list" className="mt-3 grid gap-3">
              {result.plan.days.map((day, index) => (
                <li key={index} className="rounded-xl border border-white/15 bg-slate-950/70 p-4">
                  <h3 className="font-semibold">Day {index + 1} · {day.title}</h3>
                  <p className="mt-2 text-sm text-slate-200">{day.itinerary}</p>
                  <p className="mt-3 text-sm text-amber-200">
                    Estimated cost per person · INR {formatInr.format(day.costMinInr)}–{formatInr.format(day.costMaxInr)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
          <TripChat key={result.version} itinerary={result.plan} />
        </div>
      )}
    </section>
  );
}
