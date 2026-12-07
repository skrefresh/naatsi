import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { NaatAnswer } from "./types";
import { persistShare, recallShare, shareInsert, type ShareRow } from "./share-record";
import { isShareId } from "./share-store";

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

async function optionalUserId(): Promise<string | null> {
  try {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return null;
    const { getRequest } = await import("@tanstack/react-start/server");
    const header = getRequest()?.headers?.get("authorization");
    if (!header?.toLowerCase().startsWith("bearer ")) return null;
    const response = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: key, Authorization: header },
    });
    if (!response.ok) return null;
    const user = (await response.json()) as { id?: unknown };
    return typeof user.id === "string" ? user.id : null;
  } catch {
    return null;
  }
}

async function insertShare(row: ShareRow) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("shared_answers").insert(shareInsert(row));
  if (error) throw new Error("share_insert_failed");
}

async function loadShareRow(id: string): Promise<ShareRow | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("shared_answers")
    .select("id, question, answer_markdown, sources, perspectives, created_at, user_id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("share_read_failed");
  if (!data || !isShareId(data.id)) return null;
  return {
    id: data.id,
    question: data.question,
    answer_markdown: data.answer_markdown,
    sources: data.sources as ShareRow["sources"],
    perspectives: data.perspectives as ShareRow["perspectives"],
    created_at: data.created_at,
    user_id: data.user_id,
  };
}

export const publishShare = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => answerSchema.parse(data))
  .handler(async ({ data }) => {
    const userId = await optionalUserId();
    const saved = await persistShare(data as NaatAnswer, userId, insertShare);
    return { id: saved.id };
  });

export const readShare = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .handler(async ({ data }) => recallShare(data.id, loadShareRow));
