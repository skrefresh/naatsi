<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Homepage provider branding uses local `simple-icons` SVG paths; this keeps logos crisp without runtime image requests.
- The shared shell owns the default light theme and consistent navigation, while content, results and account surfaces use semantic global tokens; this keeps the complete journey visually cohesive.
- Dark-surface branding uses one shared uploaded asset through the logo components; this prevents inconsistent header, footer and hero treatments.
- Visitor answers use a public server function backed by a server-only provider layer and source-retrieval modules; any configured model can synthesize, so no single vendor is required, and credentials stay off the client.
- Answers cross-check independent drafts from other configured providers before synthesis. The provider that writes the final answer is not included as an independent perspective, avoiding duplicate votes and visible judge roles.
- Shared answer-policy rules drive initial interface language and all generation paths; optional research fetches and model calls use cancellable per-provider deadlines, in-memory cooldowns and ordered fallbacks so a stalled or rate-limited provider cannot hold the answer or surface a vendor error.
- Private account conversations use owner-scoped conversation/message tables and route-derived thread IDs under the authenticated layout; each thread restores independently across devices.
- Conversation creation uses shared allowlisted error codes rather than raw service messages; deployment failures stay diagnosable without exposing credentials or private configuration.
- Account chat uses AI SDK UI-message streaming, AI Elements message/composer primitives and server-side persistence in the stream completion callback; the public search compatibility endpoint remains unchanged.
- Account profiles and roles are separate, with no client role mutation; privileged analytics RPCs validate the caller's role via their RLS-scoped client before contacting providers.
- Profile photos live in a private owner-folder storage bucket and are rendered through temporary signed URLs; account fields are validated server-side and never grant privileges.
- Private routes live under the client-only authenticated layout; shared account state has one root auth subscriber and clears protected query caches on sign-out.
- GA4 reporting uses a server-only Web Crypto service-account bridge and client query caching; missing credentials return unavailable metrics, never simulated visitors.
- The Three.js analytics globe is dynamically imported after hydration and plots aggregate country centroids only; visitor identity and raw questions never enter analytics reports.
- The public homepage globe uses a dynamically imported React Three Fiber scene with OrbitControls and illustrative geographic routes, not traffic data; this keeps browser-only rendering isolated and avoids implying analytics activity.

- Sitemap URLs derive from required route-level staticData.sitemap decisions, with private subtrees excluded; this keeps discovery aligned with routing and prevents advertising account content.
- Public canonical and og:url tags belong to leaf heads on the published origin; this avoids duplicate root canonicals and ambiguous page identity.
- Outside the Lovable sandbox a plain `npm run build` targets node-server (vite.config detects the sandbox; NITRO_PRESET overrides), because hosts like Hostinger run the default build script; inside Lovable the Cloudflare target stays pinned. `start.mjs` loads `.env` then boots `.output/server/index.mjs`.
- Self-hosted Node builds must stay safe even when the host starts `.output/server/index.mjs` directly: `npm run build` runs `deployment/patch-node-entry.mjs`, which (Node presets only) moves the Nitro entry to `naat-server.mjs` and writes an import-free guard entry that replaces an EEXIST stdin with an empty stream and loads `.env`; root `start.mjs` keeps the same guard. Cloudflare builds are untouched.
