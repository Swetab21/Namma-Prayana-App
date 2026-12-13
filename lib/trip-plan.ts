import { z } from "zod";

export const MAX_TRIP_DAYS = 7;
export const MAX_CITY_LENGTH = 80;
export const MAX_DESTINATIONS_LENGTH = 200;
export const MAX_PREFERENCES_LENGTH = 300;

export const tripRequestSchema = z.object({
  startCity: z.string().trim().min(1).max(MAX_CITY_LENGTH),
  destinations: z.string().trim().min(1).max(MAX_DESTINATIONS_LENGTH),
  days: z.number().int().min(1).max(MAX_TRIP_DAYS),
  preferences: z.string().trim().max(MAX_PREFERENCES_LENGTH).optional(),
});

export const tripPlanSchema = z.object({
  days: z
    .array(
      z
        .object({
          title: z.string().trim().min(1).max(80),
          itinerary: z.string().trim().min(1).max(280),
          costMinInr: z.number().int().nonnegative(),
          costMaxInr: z.number().int().nonnegative(),
        })
        .refine((day) => day.costMinInr <= day.costMaxInr),
    )
    .min(1)
    .max(MAX_TRIP_DAYS),
});

export type TripRequest = z.infer<typeof tripRequestSchema>;
export type TripPlan = z.infer<typeof tripPlanSchema>;
