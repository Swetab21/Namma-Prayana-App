# Spec: Currency estimates in trip chat

**Milestone:** M4 follow-up · **Status:** Approved

## 1. Why

As a traveller budgeting for a trip, I want to convert an amount into another currency and see the date of the exchange rate, so I can plan my spending.

## 2. Done when

- [ ] I can ask trip chat to convert an amount from one currency to another.
- [ ] The reply shows the converted amount rounded to two decimal places, its currency code, the rate date, and an **Estimate** label.
- [ ] An unsupported currency or an unavailable exchange rate produces a clear message without a guessed conversion.

## 3. Not now

Payments, card fees, and a separate converter screen. Itinerary costs continue to be shown as estimated INR ranges.

## 4. Plan

- Register a server-side `convertCurrency` tool in trip chat. Use Zod to validate a finite positive `amount` and three-letter `base` and `symbols` codes. Use one target currency per call.
- Send the validated fields to `GET https://api.frankfurter.dev/v1/latest` with a bounded timeout. Validate the response's base, input amount, rate date, and target value. The v1 response scales the returned target value when `amount` is supplied. Round that value once and keep the provider's date.
- Show the rounded result, date, and **Estimate** label from the tool response. Use the tool for currency requests and handle lookup failures with a friendly reply.

## 5. Tasks

- [x] Add the Zod schemas and Frankfurter server tool.
- [x] Connect the tool to streaming trip chat and display its result.
- [x] Check normal conversion, rounding, date, estimate label, invalid currency, and provider failure.
- [ ] Run lint and the no-key production build and review the critic checklist.

## 6. Check

- [ ] Every line in **Done when** is true.
- [ ] `docs/critic-checklist.md` passes.
- [ ] `npm run lint` and `npm run build` pass.
