"use client";

import { parseJsonEventStream, uiMessageChunkSchema, type FinishReason } from "ai";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import {
  CHAT_REPLY_ERROR,
  CHAT_TIMEOUT_ERROR,
  CHAT_UNAVAILABLE_ERROR,
  MAX_CHAT_HISTORY,
  MAX_CHAT_HISTORY_ANSWER_LENGTH,
  MAX_CHAT_QUESTION_LENGTH,
  type ChatTurn,
} from "@/lib/trip-chat";
import {
  CURRENCY_UNAVAILABLE,
  CURRENCY_UNSUPPORTED,
  currencyConversionResultSchema,
  type CurrencyConversionResult,
} from "@/lib/trip-currency";
import type { TripPlan } from "@/lib/trip-plan";

type ChatReply = { text: string; conversions: CurrencyConversionResult[] };
type ChatEntry = { question: string; reply: ChatReply };
type PendingReply =
  | ({ status: "streaming" } & ChatEntry)
  | { status: "error"; question: string; message: string };

const emptyReply: ChatReply = { text: "", conversions: [] };
const formatConvertedAmount = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function currencyResultText(result: CurrencyConversionResult) {
  if (result.status === "unavailable") return result.message;

  const converted = formatConvertedAmount.format(result.convertedAmount);
  return `Estimate · ${result.amount} ${result.base} ≈ ${converted} ${result.currency} · Rate date ${result.rateDate}`;
}

async function readReply(response: Response, onReply: (reply: ChatReply) => void) {
  if (response.status === 503) {
    throw new Error(CHAT_UNAVAILABLE_ERROR);
  }
  if (!response.ok || !response.body) {
    throw new Error(CHAT_REPLY_ERROR);
  }

  const reader = parseJsonEventStream({
    stream: response.body,
    schema: uiMessageChunkSchema,
  }).getReader();
  let text = "";
  let finishReason: FinishReason | undefined;
  const conversions = new Map<string, CurrencyConversionResult>();

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value.success) throw new Error(CHAT_REPLY_ERROR);

      const part = value.value;
      if (part.type === "abort") throw new Error(CHAT_TIMEOUT_ERROR);
      if (part.type === "error") {
        throw new Error(part.errorText === CHAT_TIMEOUT_ERROR ? CHAT_TIMEOUT_ERROR : CHAT_REPLY_ERROR);
      }
      if (part.type === "text-delta") {
        text += part.delta;
        onReply({ text, conversions: [...conversions.values()] });
      }
      if (part.type === "tool-output-available") {
        const result = currencyConversionResultSchema.safeParse(part.output);
        conversions.set(part.toolCallId, result.success
          ? result.data
          : { status: "unavailable", message: CURRENCY_UNAVAILABLE });
        onReply({ text, conversions: [...conversions.values()] });
      }
      if (part.type === "tool-input-error" || part.type === "tool-output-error") {
        conversions.set(part.toolCallId, {
          status: "unavailable",
          message: part.type === "tool-input-error" ? CURRENCY_UNSUPPORTED : CURRENCY_UNAVAILABLE,
        });
        onReply({ text, conversions: [...conversions.values()] });
      }
      if (part.type === "finish") finishReason = part.finishReason;
    }
  } finally {
    reader.releaseLock();
  }

  if (conversions.size && (finishReason === "stop" || finishReason === "tool-calls")) {
    return { text: "", conversions: [...conversions.values()] };
  }
  if (finishReason !== "stop" || !text.trim()) throw new Error(CHAT_REPLY_ERROR);
  return { text: text.trim(), conversions: [] };
}

export function TripChat({ itinerary }: { itinerary: TripPlan }) {
  const [turns, setTurns] = useState<ChatEntry[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<PendingReply | null>(null);
  const request = useRef<AbortController | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);
  const streaming = pending?.status === "streaming";

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (followLatest.current && transcript.current) {
      transcript.current.scrollTop = transcript.current.scrollHeight;
    }
  }, [pending, turns]);

  async function ask(question: string) {
    if (!question || request.current) return;

    const controller = new AbortController();
    const deadline = AbortSignal.timeout(25_000);
    request.current = controller;
    followLatest.current = true;
    setDraft("");
    setPending({ status: "streaming", question, reply: emptyReply });

    try {
      const history: ChatTurn[] = turns.slice(-MAX_CHAT_HISTORY).map(({ question, reply }) => ({
        question,
        answer: (reply.text || reply.conversions.map(currencyResultText).join("\n"))
          .slice(0, MAX_CHAT_HISTORY_ANSWER_LENGTH),
      }));
      const response = await fetch("/api/trip-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itinerary, history, question }),
        signal: AbortSignal.any([controller.signal, deadline]),
      });
      const reply = await readReply(response, (reply) => {
        if (!controller.signal.aborted) {
          setPending({ status: "streaming", question, reply });
        }
      });
      if (!controller.signal.aborted) {
        setTurns((previous) => [...previous, { question, reply }]);
        setPending(null);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        let message = CHAT_REPLY_ERROR;
        if (deadline.aborted || (error instanceof Error && error.message === CHAT_TIMEOUT_ERROR)) {
          message = CHAT_TIMEOUT_ERROR;
        } else if (error instanceof Error && error.message === CHAT_UNAVAILABLE_ERROR) {
          message = CHAT_UNAVAILABLE_ERROR;
        }
        setPending({ status: "error", question, message });
      }
    } finally {
      controller.abort();
      request.current = null;
    }
  }

  function submitQuestion(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(draft.trim());
  }

  const entries = pending
    ? [...turns, { question: pending.question, reply: streaming ? pending.reply : emptyReply }]
    : turns;

  return (
    <section
      aria-labelledby="trip-chat-heading"
      className="min-w-0 rounded-2xl border border-white/15 bg-slate-950/75 p-5 sm:p-6"
    >
      <h2 id="trip-chat-heading" className="text-xl font-semibold">Ask about your trip</h2>
      {entries.length === 0 ? (
        <p className="mt-2 text-sm text-slate-300">
          Ask about a day, convert a cost to another currency, or explore a change.
        </p>
      ) : (
        <div
          ref={transcript}
          role="region"
          aria-label="Trip conversation"
          tabIndex={0}
          className="mt-4 max-h-96 overflow-y-auto rounded-lg pr-2 focus-visible:outline-2 focus-visible:outline-amber-300"
          onScroll={(event) => {
            const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
            followLatest.current = scrollHeight - scrollTop - clientHeight <= 32;
          }}
        >
          <ol role="list" className="grid gap-4 pb-1 text-sm">
            {entries.map(({ question, reply }, index) => (
              <li key={index} className="grid gap-2">
                <p className="ml-6 rounded-xl bg-amber-300/15 px-3 py-2 wrap-anywhere">
                  <span className="sr-only">You asked: </span>{question}
                </p>
                {reply.text && reply.conversions.length === 0 && (
                  <p className="mr-6 rounded-xl bg-white/10 px-3 py-2 leading-relaxed wrap-anywhere whitespace-pre-wrap">
                    <span className="sr-only">Trip planner: </span>{reply.text}
                  </p>
                )}
                {reply.conversions.map((result, resultIndex) => (
                  <p
                    key={resultIndex}
                    role={result.status === "unavailable" ? "alert" : undefined}
                    className="mr-6 rounded-xl bg-white/10 px-3 py-2 leading-relaxed wrap-anywhere"
                  >
                    {currencyResultText(result)}
                  </p>
                ))}
              </li>
            ))}
          </ol>
        </div>
      )}

      <p role="status" className="mt-2 text-sm text-slate-300 empty:hidden">
        {streaming ? "Writing a reply…" : turns.length > 0 && !pending ? "Reply ready." : ""}
      </p>

      {pending?.status === "error" && (
        <div className="mt-3 rounded-lg border border-rose-300/40 p-3 text-sm">
          <p role="alert" className="text-rose-100">{pending.message}</p>
          <button
            type="button"
            className="mt-2 font-semibold text-amber-200 underline underline-offset-4"
            onClick={() => void ask(pending.question)}
          >
            Try again
          </button>
        </div>
      )}

      <form onSubmit={submitQuestion} className="mt-4 grid gap-2">
        <label htmlFor="trip-chat-question" className="text-sm font-medium">Your question</label>
        <textarea
          id="trip-chat-question"
          rows={2}
          required
          maxLength={MAX_CHAT_QUESTION_LENGTH}
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
          placeholder="How could I make Day 2 more relaxed?"
          className="w-full rounded-lg border border-white/25 bg-slate-950/50 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        />
        <button
          type="submit"
          disabled={streaming || !draft.trim()}
          className="justify-self-start rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </section>
  );
}
