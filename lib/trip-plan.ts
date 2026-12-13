import { z } from "zod";

export const MAX_TRIP_DAYS = 7;
export const MAX_TRIP_DESCRIPTION_LENGTH = 1000;

const tripDaysSchema = z.number().int().min(1).max(MAX_TRIP_DAYS);

export const tripRequestSchema = z.union([
  z.object({
    description: z.string().trim().min(1).max(MAX_TRIP_DESCRIPTION_LENGTH),
    days: tripDaysSchema,
  }),
  z.object({
    startCity: z.string().trim().min(1).max(80),
    destinations: z.string().trim().min(1).max(200),
    days: tripDaysSchema,
    preferences: z.string().trim().max(300).optional(),
  }),
]);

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
