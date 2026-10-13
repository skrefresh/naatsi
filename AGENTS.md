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
- The shared shell owns the default dark theme and consistent navigation, while content, results and account surfaces use semantic global tokens; this keeps the complete journey visually cohesive.
- Dark-surface branding uses one shared uploaded asset through the logo components; this prevents inconsistent header, footer and hero treatments.
- Visitor answers use a public server function backed by server-only AI Gateway and source-retrieval modules; this protects credentials while keeping the question form account-free.
- Answers cross-check independent drafts from external AI providers (server-only keys, failures marked unavailable) before a Lovable AI judge writes the final answer; one provider outage never blocks an answer.
- Account profiles and roles are separate, with no client role mutation; privileged analytics RPCs validate the caller's role via their RLS-scoped client before contacting providers.
- Private routes live under the client-only authenticated layout; shared account state has one root auth subscriber and clears protected query caches on sign-out.
- GA4 reporting uses a server-only Web Crypto service-account bridge and client query caching; missing credentials return unavailable metrics, never simulated visitors.
- The Three.js analytics globe is dynamically imported after hydration and plots aggregate country centroids only; visitor identity and raw questions never enter analytics reports.
- The public homepage globe uses a dynamically imported React Three Fiber scene with OrbitControls and illustrative geographic routes, not traffic data; this keeps browser-only rendering isolated and avoids implying analytics activity.
