import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";

const movieQuoteSchema = z.object({
  quote: z.string().trim().min(1).max(100),
  film: z.string().trim().min(1),
});

export async function POST() {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      output: Output.object({ schema: movieQuoteSchema }),
      prompt:
        "Give one famous, family-friendly line of movie dialogue (at most 100 characters) and its film title. Use the exact dialogue without surrounding quotation marks. If you are unsure about the wording or the film, choose a different quote you know well.",
      maxOutputTokens: 256,
    });
    return Response.json({ ...output, model: GEMINI_MODEL });
  } catch (error) {
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
