# Spec: Scenic background and trip preferences

**Milestone:** M4 · **Status:** Approved

## 1. Why

As a traveller planning a trip in India, I want to see Hampi’s Stone Chariot and tell the planner who's travelling and what kind of hotel I prefer, so it can suggest a trip that suits my group.

## 2. Done when

- [ ] I see one people-free photo of Hampi’s Stone Chariot behind the entire home page, and the form remains readable on phones and desktops.
- [ ] I can enter the total number of passengers and select how many are children and seniors. I see a clear message if the two counts add up to more than the total.
- [ ] I can select a preferred hotel rating from 1 to 5 stars or choose **No preference**.
- [ ] The itinerary uses my group details to guide activities and pacing, reflects the hotel preference in lodging suggestions, and labels costs as estimated INR ranges per person.

## 3. Not now

Booking hotels, checking room availability, and quoting live room rates.

## 4. Plan

- Use the [Stone Chariot at Hampi](https://commons.wikimedia.org/wiki/File:The_Stone_Chariot,Hampi.jpg) as the single full-page background. Credit the photographer and keep a dark overlay for readability while scrolling.
- Add group counts and a hotel star picker to the existing form. Default to one passenger, zero children or seniors, and **No preference**. Count children and seniors within the passenger total.
- Validate the new fields with Zod in the form and server route. Apply defaults to earlier request payloads and preserve the entered values on **Try again**.
- Pass the preferences to the existing Gemini request. Use counts to inform the itinerary and the star preference to inform lodging and per-person cost estimates. Keep the exact day-card count and response time checks.

## 5. Tasks

- [x] Add the scenery assets, credits, and responsive background styles.
- [x] Add the form controls, validation, and planner prompt changes.
- [ ] Verify a mixed-age group, invalid counts, hotel preferences, and retry. Check the background and form contrast on desktop and phone.
- [ ] Run lint and the no-key production build, review the critic checklist, and update the changelog.

## 6. Check

- [ ] Every line in **Done when** is true.
- [ ] `docs/critic-checklist.md` passes.
- [ ] `npm run lint` and `npm run build` pass.
