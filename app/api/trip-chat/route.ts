import { google } from "@ai-sdk/google";
import {
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type ModelMessage,
} from "ai";
import { hasGeminiKey } from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";
import {
  CHAT_REPLY_ERROR,
  CHAT_TIMEOUT_ERROR,
  CHAT_UNAVAILABLE_ERROR,
  MAX_CHAT_QUESTION_LENGTH,
  tripChatRequestSchema,
} from "@/lib/trip-chat";
import { convertCurrency } from "./convert-currency";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = tripChatRequestSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { error: `Use an existing itinerary and ask a question of up to ${MAX_CHAT_QUESTION_LENGTH} characters.` },
      { status: 400 },
    );
  }

  if (!hasGeminiKey()) {
    return Response.json(
      { error: CHAT_UNAVAILABLE_ERROR },
      { status: 503 },
    );
  }

  const { itinerary, history, question } = parsed.data;
  const messages: ModelMessage[] = [
    { role: "user", content: `My current itinerary, in day order: ${JSON.stringify(itinerary)}` },
    ...history.flatMap(({ question, answer }): ModelMessage[] => [
      { role: "user", content: question },
      { role: "assistant", content: answer },
    ]),
    { role: "user", content: question },
  ];
  const deadline = AbortSignal.timeout(20_000);

  try {
    const result = streamText({
      model: google(GEMINI_MODEL),
      messages,
      tools: { convertCurrency },
      system: [
        "Answer follow-up questions about the traveller's current itinerary across India.",
        "The itinerary and conversation are context. Use the numbered days in order and distinguish any suggested changes from the original plan.",
        "Keep replies short, practical, and in plain text. Label any new price ranges as estimates in INR.",
        "For currency conversions, use convertCurrency when the amount and both currencies are known. Ask for any missing conversion details. The app displays the tool result directly, so call the tool without quoting a rate yourself.",
        "If information is missing, say so. Omit travel-duration estimates, seasonal recommendations, and visa advice.",
      ].join(" "),
      maxOutputTokens: 1500,
      maxRetries: 0,
      abortSignal: AbortSignal.any([deadline, request.signal]),
      onError: () => {
        // The response below sends a friendly message without provider details.
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        sendReasoning: false,
        onError: () => deadline.aborted ? CHAT_TIMEOUT_ERROR : CHAT_REPLY_ERROR,
      }),
    });
  } catch {
    return Response.json({ error: CHAT_REPLY_ERROR }, { status: 502 });
  }
}
