import { tool } from "ai";
import { z } from "zod";
import {
  CURRENCY_UNAVAILABLE,
  CURRENCY_UNSUPPORTED,
  currencyConversionInputSchema,
  currencyConversionResultSchema,
  type CurrencyConversionResult,
} from "@/lib/trip-currency";

const latestRatesSchema = z.object({
  amount: z.number().positive(),
  base: z.string(),
  date: z.iso.date(),
  rates: z.record(z.string(), z.number().nonnegative()),
});

export const convertCurrency = tool({
  description: "Convert a stated amount between currencies using Frankfurter's latest published rate. The traveller sees the dated estimate directly.",
  inputSchema: currencyConversionInputSchema,
  outputSchema: currencyConversionResultSchema,
  execute: async ({ amount, base, symbols }, { abortSignal }): Promise<CurrencyConversionResult> => {
    const url = new URL("https://api.frankfurter.dev/v1/latest");
    url.search = new URLSearchParams({ amount: String(amount), base, symbols }).toString();
    const deadline = AbortSignal.timeout(5_000);

    try {
      const response = await fetch(url, {
        cache: "no-store",
        signal: abortSignal ? AbortSignal.any([abortSignal, deadline]) : deadline,
      });

      if ([400, 404, 422].includes(response.status)) {
        return { status: "unavailable", message: CURRENCY_UNSUPPORTED };
      }
      if (!response.ok) {
        return { status: "unavailable", message: CURRENCY_UNAVAILABLE };
      }

      const data = latestRatesSchema.safeParse(await response.json());
      if (!data.success || data.data.base !== base || data.data.amount !== amount) {
        return { status: "unavailable", message: CURRENCY_UNAVAILABLE };
      }

      const converted = symbols === base ? amount : data.data.rates[symbols];
      if (converted === undefined) {
        return { status: "unavailable", message: CURRENCY_UNSUPPORTED };
      }

      // Frankfurter has already applied the amount to the target value.
      return {
        status: "estimate",
        amount,
        base,
        currency: symbols,
        convertedAmount: Number(converted.toFixed(2)),
        rateDate: data.data.date,
      };
    } catch {
      return { status: "unavailable", message: CURRENCY_UNAVAILABLE };
    }
  },
});
