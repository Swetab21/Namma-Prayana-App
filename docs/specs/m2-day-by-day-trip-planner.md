# Spec: Day-by-day India trip planner

**Milestone:** M2 · **Status:** Approved

## 1. Why

As a traveller planning a trip in India, I want to describe my trip in a short form and see a day-by-day plan, so that I have a realistic first draft without hours of research.

## 2. Done when

- [ ] I can describe my trip and travel needs in one text area and pick a trip length.
- [ ] When I submit a valid trip, I see exactly one card per requested day, in order.
- [ ] Every cost is shown as a range in INR and labelled as an estimate.
- [ ] A successful plan appears in under 15 seconds from clicking **Plan my trip**.
- [ ] If planning fails or times out, I see a clear message and a **Try again** button that resubmits my trip without retyping it.

## 3. Not now

- **Follow-up chat.** As a traveller looking at my plan, I want to ask follow-up questions and see the answer as it's written, so that I can understand and adjust the plan without starting over.
- Bookings, saved trips, accounts, and visa guidance.

## 4. Plan

- Add one text area to the home page for a paragraph about the trip, including places, interests, budget, and travel needs. Keep a 1–7 day selector so the traveller can request an exact number of cards within the time and token limits.
- Add a server-only `POST /api/trip-plan` handler. Validate the request and Gemini response with Zod. Require one entry per requested day and an ordered, nonnegative INR cost range per entry. Number the cards from the validated list.
- Use `GEMINI_MODEL` and one structured Gemini call capped at 1,500 output tokens. Give each day a short itinerary and an estimated cost range for that day. Supply travel times and seasonal details only from validated reference data when available. The reference files are currently missing, so leave those details out until the data is available.
- Give the server call a deadline below 15 seconds to leave time to render the cards. Show a loading state and use a browser timeout to show a friendly error if the request stalls. Keep form values for a user-triggered retry.

## 5. Tasks

- [x] Add the request and itinerary schemas and the server route.
- [x] Add the form, day cards, loading state, and retry flow.
- [ ] Verify one-day and multi-day requests in the browser. Measure submit-to-render time on a successful request and simulate failure and timeout to verify retry.
- [ ] Run lint and the production build with no API key. Review the critic checklist and update the home-page changelog.

## 6. Check

- [ ] Every line in **Done when** is true.
- [ ] `docs/critic-checklist.md` passes.
- [ ] `npm run lint` and `npm run build` pass.
