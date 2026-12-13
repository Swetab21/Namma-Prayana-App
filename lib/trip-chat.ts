import { z } from "zod";
import { tripPlanSchema } from "@/lib/trip-plan";

export const MAX_CHAT_QUESTION_LENGTH = 500;
export const MAX_CHAT_HISTORY = 4;
export const MAX_CHAT_HISTORY_ANSWER_LENGTH = 6000;

export const CHAT_REPLY_ERROR = "We couldn’t finish your reply. Please try again.";
export const CHAT_TIMEOUT_ERROR = "Your reply took too long. Please try again.";
export const CHAT_UNAVAILABLE_ERROR = "Trip chat is unavailable right now. Please try again later.";

const questionSchema = z.string().trim().min(1).max(MAX_CHAT_QUESTION_LENGTH);

const chatTurnSchema = z.object({
  question: questionSchema,
  answer: z.string().trim().min(1).max(MAX_CHAT_HISTORY_ANSWER_LENGTH),
});

export const tripChatRequestSchema = z.object({
  itinerary: tripPlanSchema,
  history: z.array(chatTurnSchema).max(MAX_CHAT_HISTORY),
  question: questionSchema,
});

export type ChatTurn = z.infer<typeof chatTurnSchema>;
