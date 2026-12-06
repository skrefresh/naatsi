import type { NaatSource } from "./types";

const LATAM = /\.(ar|bo|br|cl|co|cr|cu|do|ec|gt|hn|ni|pa|pe|py|sv|uy|ve)$/;

export function regionalTier(domain: string) {
  const host = domain.toLowerCase();
  if (host.endsWith(".mx") || host.includes("mexico")) return 0;
  if (LATAM.test(host) || host.endsWith(".lat")) return 1;
  if (host.endsWith(".es")) return 2;
  return 3;
}

export function preferRegionalSources<T extends { domain: string; rank: number }>(
  sources: T[],
): T[] {
  return [...sources]
    .sort((a, b) => regionalTier(a.domain) - regionalTier(b.domain) || a.rank - b.rank)
    .map((source, index) => ({ ...source, rank: index + 1 }));
}

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function stripTags(value: string) {
  return decodeEntities(value.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export function decodeDuckDuckGoUrl(href: string) {
  try {
    const withProtocol = href.startsWith("//") ? `https:${href}` : href;
    const parsed = new URL(withProtocol, "https://html.duckduckgo.com");
    const wrapped = parsed.searchParams.get("uddg");
    const target = new URL(wrapped ? decodeURIComponent(wrapped) : parsed.href);
    if (target.protocol !== "https:" && target.protocol !== "http:") return null;
    if (target.hostname.endsWith("duckduckgo.com")) return null;
    return target.toString();
  } catch {
    return null;
  }
}

export function parseDuckDuckGoResults(html: string, limit: number) {
  if (/anomaly-modal|unfortunately,\s*bots/i.test(html)) return [];
  const pattern =
    /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]{0,900}?<(?:a|td)[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|td)>/gi;
  const results: Array<{ title: string; url: string; snippet: string }> = [];
  for (const match of html.matchAll(pattern)) {
    const url = decodeDuckDuckGoUrl(decodeEntities(match[1] ?? ""));
    const title = stripTags(match[2] ?? "");
    const snippet = stripTags(match[3] ?? "");
    if (!url || !title || !snippet) continue;
    results.push({ title, url, snippet });
    if (results.length >= limit) break;
  }
  return results;
}

export function duckDuckGoSources(html: string, limit: number): NaatSource[] {
  return preferRegionalSources(
    parseDuckDuckGoResults(html, limit).flatMap((result, index) => {
      try {
        return [
          {
            id: `ddg-${index + 1}`,
            title: result.title,
            url: result.url,
            domain: new URL(result.url).hostname.replace(/^www\./, ""),
            snippet: result.snippet.slice(0, 900),
            rank: index + 1,
            demo: false,
          },
        ];
      } catch {
        return [];
      }
    }),
  ).slice(0, limit);
}
