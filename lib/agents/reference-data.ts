import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { z } from "zod";

export function tripDestinations(destinations: string) {
  const stops = destinations.split(/[,;\n]+/).map((stop) => stop.trim()).filter(Boolean);
  return stops.length ? stops : [destinations];
}

export async function readReferenceData<T>(
  filename: "india-seasons.json" | "india-travel-times.json",
  schema: z.ZodType<T>,
  signal: AbortSignal,
): Promise<T | undefined> {
  let contents: string;
  try {
    contents = await readFile(join(process.cwd(), "data", filename), { encoding: "utf8", signal });
  } catch (error) {
    signal.throwIfAborted();
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }

  try {
    const result = schema.safeParse(JSON.parse(contents));
    return result.success ? result.data : undefined;
  } catch (error) {
    if (error instanceof SyntaxError) return undefined;
    throw error;
  }
}
