import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { NaatAnswer } from "./types";
import { isShareId, loadShare, saveShare } from "./share-store";

const answerSchema = z
  .object({
    id: z.string(),
    question: z.string().min(3).max(500),
    language: z.enum(["es", "en"]),
    headline: z.string().min(1).max(400),
    paragraphs: z.array(z.string()).max(6),
    keyPoints: z.array(z.string()).max(8),
    agreementLevel: z.enum(["high", "partial", "divergent"]),
    sources: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          url: z.string().url(),
          domain: z.string(),
          snippet: z.string(),
          rank: z.number(),
          demo: z.boolean(),
        }),
      )
      .max(8),
    perspectives: z
      .array(
        z.object({
          provider: z.string(),
          providerLabel: z.string(),
          model: z.string(),
          summary: z.string(),
          agrees: z.array(z.string()),
          differs: z.array(z.string()),
          latencyMs: z.number(),
          status: z.enum(["ok", "unavailable"]),
        }),
      )
      .max(8),
  })
  .passthrough();

export const publishShare = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => answerSchema.parse(data))
  .handler(async ({ data }) => ({ id: saveShare(data as NaatAnswer) }));

export const readShare = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .handler(async ({ data }) => {
    if (!isShareId(data.id)) return null;
    return loadShare(data.id) ?? null;
  });
