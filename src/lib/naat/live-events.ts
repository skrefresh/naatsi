import type { NaatAnswer, NaatSource } from "./types";

export type LiveSources = { sources: NaatSource[] };
export type LivePerspective = {
  provider: string;
  label: string;
  delta?: string;
  text?: string;
  done?: boolean;
};
export type LiveToken = { delta: string };
export type LiveError = { message: string };

export type LiveHandlers = {
  sources?: (data: LiveSources) => void;
  perspective?: (data: LivePerspective) => void;
  token?: (data: LiveToken) => void;
  done?: (data: NaatAnswer) => void;
  error?: (data: LiveError) => void;
};

export async function readAskStream(response: Response, handlers: LiveHandlers) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("empty_stream");
  const decoder = new TextDecoder();
  let buffer = "";
  const flush = (chunk: string) => {
    const lines = chunk.split("\n");
    let event = "message";
    const data: string[] = [];
    for (const line of lines) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trim());
    }
    if (!data.length) return;
    const payload = JSON.parse(data.join("\n")) as never;
    if (event === "sources") handlers.sources?.(payload);
    else if (event === "perspective") handlers.perspective?.(payload);
    else if (event === "token") handlers.token?.(payload);
    else if (event === "done") handlers.done?.(payload);
    else if (event === "error") handlers.error?.(payload);
  };
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";
      for (const part of parts) flush(part);
    }
    if (buffer.trim()) flush(buffer);
  } finally {
    reader.releaseLock();
  }
}
