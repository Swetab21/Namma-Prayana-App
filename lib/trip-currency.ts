import { z } from "zod";

export const CURRENCY_UNSUPPORTED = "I couldn’t find a rate for those currencies. Check the currency codes and try again.";
export const CURRENCY_UNAVAILABLE = "Exchange rates are unavailable right now. Please try again.";

const currencyCodeSchema = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/);

export const currencyConversionInputSchema = z.object({
  amount: z.number().positive().describe("Amount in the base currency"),
  base: currencyCodeSchema.describe("Three-letter source currency code"),
  symbols: currencyCodeSchema.describe("One three-letter target currency code"),
});

export const currencyConversionResultSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("estimate"),
    amount: z.number().positive(),
    base: currencyCodeSchema,
    currency: currencyCodeSchema,
    convertedAmount: z.number().nonnegative(),
    rateDate: z.iso.date(),
  }),
  z.object({
    status: z.literal("unavailable"),
    message: z.enum([CURRENCY_UNSUPPORTED, CURRENCY_UNAVAILABLE]),
  }),
]);

export type CurrencyConversionResult = z.infer<typeof currencyConversionResultSchema>;
