import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MAX_QUESTION_LENGTH, type NaatAnswer } from "./types";

const searchInput = z.object({
  question: z.string().trim().min(3).max(MAX_QUESTION_LENGTH),
  previousQuestion: z.string().trim().min(3).max(MAX_QUESTION_LENGTH).optional(),
});

export const naatSearch = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => searchInput.parse(data))
  .handler(async ({ data }): Promise<NaatAnswer> => {
    const { runNaatSearch } = await import("./pipeline.server");
    return runNaatSearch(data.question, data.previousQuestion);
  });

export const naatFeedback = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        answerId: z.string().min(1),
        rating: z.enum(["up", "down"]),
        comment: z.string().trim().max(1000).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    // Feedback is acknowledged now and persisted once the database is enabled.
    console.info("naat_feedback", { answerId: data.answerId, rating: data.rating });
    return { ok: true };
  });
