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

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  ...(selfHostPreset ? { nitro: { preset: selfHostPreset } } : {}),
});
