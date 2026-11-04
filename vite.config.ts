// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Self-hosting (Hostinger Node.js etc.): outside Lovable, a plain `npm run build`
// produces a Node server in .output/server/index.mjs. Override with NITRO_PRESET.
// Inside Lovable the shared config always pins its own Cloudflare target.
const insideLovable =
  process.env["LOVABLE_SANDBOX"] === "1" || !!process.env["DEV_SERVER__PROJECT_PATH"];
const selfHostPreset = process.env["NITRO_PRESET"] || (insideLovable ? undefined : "node-server");

// Self-hosted builds (e.g. Hostinger) may run without a .env at build time. The
// browser bundle then has no backend URL and every page shows the error screen.
// These values are public (publishable key), so default them when missing.
if (!insideLovable) {
  const publicDefaults: Record<string, string> = {
    VITE_SUPABASE_URL: "https://nsllinmtcsajjomflawj.supabase.co",
    VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_MIFJx-hOjeMmR9H6WA67CQ_HvETd3A2",
    VITE_SUPABASE_PROJECT_ID: "nsllinmtcsajjomflawj",
  };
  for (const [key, value] of Object.entries(publicDefaults)) {
    if (!process.env[key]) process.env[key] = value;
  }
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Self-host: plain hash-only server file names. Default names contain "@", "+"
  // and "[...]", which some hosting file-sync steps drop, breaking every page.
  ...(selfHostPreset
    ? {
        // rolldownConfig is passed through to Nitro but missing from the shared config's type.
        nitro: {
          preset: selfHostPreset,
          rolldownConfig: { output: { chunkFileNames: "_chunks/c-[hash].mjs" } },
        } as { preset?: string },
      }
    : {}),
});
