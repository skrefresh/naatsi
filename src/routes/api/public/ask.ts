import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { PROVIDERS_BUSY_MESSAGE } from "@/lib/naat/answer-policy";
import { NaatProviderError } from "@/lib/naat/provider-health";
import { MAX_QUESTION_LENGTH } from "@/lib/naat/types";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const input = z.object({
  question: z.string().trim().min(3).max(MAX_QUESTION_LENGTH),
  previousQuestion: z.string().trim().min(3).max(MAX_QUESTION_LENGTH).optional(),
});

// Public answer endpoint used by the static (Hostinger) build of the site.
export const Route = createFileRoute("/api/public/ask")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: cors }),
      POST: async ({ request }) => {
        const parsed = input.safeParse(await request.json().catch(() => null));
        if (!parsed.success)
          return Response.json({ error: "invalid_question" }, { status: 400, headers: cors });
        try {
          const { runNaatSearch } = await import("@/lib/naat/pipeline.server");
          return Response.json(
            await runNaatSearch(parsed.data.question, parsed.data.previousQuestion),
            { headers: cors },
          );
        } catch (error) {
          if (error instanceof NaatProviderError) {
            const status = error.code === "no_providers" ? 503 : 502;
            return Response.json(
              { error: error.code, message: error.message },
              { status, headers: cors },
            );
          }
          return Response.json(
            { error: "answer_failed", message: PROVIDERS_BUSY_MESSAGE },
            { status: 502, headers: cors },
          );
        }
      },
    },
  },
});
