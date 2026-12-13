import { MovieQuoteButton } from "@/components/movie-quote-button";
import { Rangoli } from "@/components/rangoli";
import { ScenicPhotoCredits } from "@/components/scenic-background";
import { TripPlanner } from "@/components/trip-planner";

type ChangelogEntry = {
  milestone: string;
  title: string;
  changes: string[];
};

// Newest first. Add an entry here each time you finish a milestone.
const changelog: ChangelogEntry[] = [
  {
    milestone: "M4",
    title: "Scenic backgrounds and trip preferences",
    changes: [
      "People-free photos of Hampi, Belur, and Halebidu behind the whole page",
      "Passenger counts and preferred hotel stars guide itinerary suggestions",
      "Trip chat converts costs and shows a dated currency estimate",
    ],
  },
  {
    milestone: "M3",
    title: "Trip follow-up chat",
    changes: [
      "Ask questions beside the itinerary and read replies as they arrive",
      "Follow up on a day, an estimated cost, or a change you’re considering",
    ],
  },
  {
    milestone: "M2",
    title: "Day-by-day trip planner",
    changes: [
      "Plan a one- to seven-day trip across India",
      "See a daily itinerary and estimated INR cost range per person",
      "Retry with the same trip details if planning fails",
    ],
  },
  {
    milestone: "M0",
    title: "Placeholder app live",
    changes: [
      "Next.js, TypeScript and Tailwind starter, deployed on Vercel",
      "Gemini API key kept on the server, checked by /api/health",
      "Model ID set in one place: lib/model.ts",
      "Shared project rules for AI coding assistants",
      "Night-sky landing page with rangoli-inspired art",
      "\"Show me a movie quote\" button to check the Gemini connection",
    ],
  },
];

export default function Home() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-24 text-white">
      {/* Decorative rangoli art, behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Rangoli className="absolute bottom-0 left-1/2 w-[150vmin] max-w-none -translate-x-1/2 translate-y-1/2 opacity-20 sm:w-[100vmin]" />
        <Rangoli className="absolute -left-20 -top-20 w-52 opacity-15 sm:-left-28 sm:-top-28 sm:w-80" />
        <Rangoli className="absolute -right-20 -top-20 w-52 opacity-15 sm:-right-28 sm:-top-28 sm:w-80" />
      </div>

      <div className="relative w-full max-w-5xl text-center">
        <header className="mx-auto max-w-xl">
          <p className="text-sm font-medium uppercase tracking-widest text-amber-300">
            AI Developers Workshop
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            India Trip Planner
          </h1>
          <p className="mt-4 text-lg text-white/75">
            Create a day-by-day plan for your trip across India.
          </p>
        </header>

        <TripPlanner />

        <div className="mx-auto max-w-xl">
          <MovieQuoteButton />
        </div>

        <section aria-labelledby="changelog" className="mx-auto mt-16 max-w-xl text-left">
          <h2
            id="changelog"
            className="text-sm font-medium uppercase tracking-widest text-white/60"
          >
            Changelog
          </h2>
          <ol className="mt-4 space-y-4">
            {changelog.map((entry) => (
              <li
                key={entry.milestone}
                className="rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm"
              >
                <p className="flex items-baseline gap-3">
                  <span className="rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                    {entry.milestone}
                  </span>
                  <span className="font-medium">{entry.title}</span>
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-white/80">
                  {entry.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
        <ScenicPhotoCredits />
      </div>
    </main>
  );
}
