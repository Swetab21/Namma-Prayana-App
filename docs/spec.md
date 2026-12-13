# Spec: Four-agent trip planner

**Milestone:** M4 follow-up · **Status:** Approved

## 1. Why

As a traveller planning a trip in India, I want one day-by-day itinerary that accounts for the season, transport, budget, and local culture, so my first draft is practical for my group.

## 2. Done when

- [ ] The planner shows exactly one card per requested day and labels daily INR cost ranges as estimates.
- [ ] The itinerary uses available seasonal and travel-time reference data. For destinations or dates without coverage, it avoids specific claims about season or travel duration.
- [ ] Successful plans appear within the existing 15-second browser target. If planning fails or times out, the traveller sees a clear message and can retry with the same inputs.

## 3. Not now

New form fields, live fares or bookings, and changes to follow-up chat.

## 4. Plan

Each agent in `lib/agents/` takes the validated `TripRequest` and returns an object typed from a Zod schema.

| Agent | Typed output | Source and scope |
| --- | --- | --- |
| `season.ts` | `SeasonReport` with the stated travel month, if any, and notes by destination | Use validated `data/india-seasons.json` entries for the requested month. Report missing coverage when a month or matching data is unavailable. |
| `logistics.ts` | `LogisticsReport` with route legs, transport modes, and known travel minutes | Use validated `data/india-travel-times.json` entries for travel durations. Leave unknown durations empty and flag uncovered legs. |
| `budget.ts` | `BudgetReport` with per-person daily INR estimate ranges and cost assumptions | Account for group size, children, seniors, and the hotel preference. Validate nonnegative amounts and ordered ranges. |
| `culture.ts` | `CultureReport` with destination-specific activity suggestions and any relevant etiquette notes | Use the traveller’s interests and group needs to suggest activities. Leave uncertain details out. |

- Run all four agents in the existing server-only trip route with `Promise.all`. Give the agents and composer the same request deadline. Cancel pending work on failure and reuse the current error and retry flow.
- Pass the original request and all four reports to `lib/agents/composer.ts`. Return an `Itinerary` using the existing `tripPlanSchema` so the browser receives the same shape. Validate the day count against the request before sending it.
- Use `GEMINI_MODEL` through the Google provider for any model call, validate structured outputs with `Output.object`, and cap each generation at 1,500 output tokens. Keep credentials and generation on the server.
- The two reference JSON files are missing from the repository. Until validated data is available, the season and logistics agents return typed results that indicate what coverage is missing.

## 5. Tasks

- [x] Implement the season agent and run `npm run build` without an API key. TypeScript passed. Turbopack could not open its local worker port.
- [x] Implement the logistics agent and run `npm run build` without an API key. TypeScript passed. Turbopack hit the same local port restriction.
- [x] Implement the budget agent and run `npm run build` without an API key. TypeScript passed. Turbopack hit the same local port restriction.
- [x] Implement the culture agent and run `npm run build` without an API key. Lint passed. Turbopack hit the same local port restriction.
- [x] Implement the composer and connect the route with `Promise.all`. Verified all four reports, the response shape, sibling cancellation, and friendly errors for failure and timeout.
- [ ] Verify reference-data gaps, estimate ranges, shared timeout handling, and browser timing. Run lint and a final no-key production build.

## 6. Check

- [ ] Every item in **Done when** is true.
- [ ] `docs/critic-checklist.md` passes or lists the known gaps.
- [ ] `npm run lint` and `npm run build` pass.
