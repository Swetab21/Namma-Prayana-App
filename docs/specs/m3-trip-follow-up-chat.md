# Spec: Streaming trip follow-up chat

**Milestone:** M3 · **Status:** Approved

## Plan

- Show **Ask about your trip** to the right of the itinerary on wide screens and below the day cards on phones. Keep the form and page header at a comfortable reading width. Open the chat when an itinerary is available.
- Add a server-only `POST /api/trip-chat` route. Reuse the itinerary schema and use Zod to validate the question and a bounded amount of recent conversation. Stream one Gemini response per question with `streamText`, `GEMINI_MODEL`, and a maximum of 1,500 output tokens. Use the AI SDK's message stream to send both text and errors to the browser.
- Give Gemini the current itinerary as context so travellers can ask about a specific day, understand cost estimates, or get suggestions for a different pace. Keep suggestions in the chat and label any added INR cost ranges as estimates.
- Show the answer as it arrives and allow one reply at a time. If a reply fails or times out, display a friendly message and let the traveller retry the same question. Keep the conversation in the current page session and start a fresh chat when a new itinerary replaces the previous one.

## Tasks

- [x] Add request validation and the server route for streaming answers and handling errors.
- [x] Add the chat panel and responsive results layout using the existing dependencies.
- [ ] Verify the desktop and phone layouts, incremental replies, a second question that refers to the first, failure and retry, and chat reset for a new itinerary.
- [ ] Run lint and the production build with no API key, review the critic checklist, and update the changelog.
