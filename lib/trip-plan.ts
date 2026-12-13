import { z } from "zod";

export const MAX_TRIP_DAYS = 7;
export const MAX_CITY_LENGTH = 80;
export const MAX_DESTINATIONS_LENGTH = 200;
export const MAX_PREFERENCES_LENGTH = 300;

const passengerCountError = "Children and seniors together can’t exceed the total passengers.";

export const tripRequestSchema = z
  .object({
    startCity: z.string().trim().min(1).max(MAX_CITY_LENGTH),
    destinations: z.string().trim().min(1).max(MAX_DESTINATIONS_LENGTH),
    days: z.number().int().min(1).max(MAX_TRIP_DAYS),
    preferences: z.string().trim().max(MAX_PREFERENCES_LENGTH).optional(),
    passengers: z.number().int().min(1).default(1),
    children: z.number().int().nonnegative().default(0),
    seniors: z.number().int().nonnegative().default(0),
    hotelStars: z.number().int().min(1).max(5).optional(),
  })
  .refine((trip) => trip.children + trip.seniors <= trip.passengers, {
    path: ["passengers"],
    message: passengerCountError,
  });

export function tripRequestError(error: z.ZodError) {
  if (error.issues.some((issue) => issue.message === passengerCountError)) {
    return passengerCountError;
  }

  return `Enter a starting city, destinations in India, and 1–${MAX_TRIP_DAYS} days. Check that the passenger counts and hotel preference are valid.`;
}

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
