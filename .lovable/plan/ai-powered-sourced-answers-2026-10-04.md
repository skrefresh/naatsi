# AI-powered sourced answers

## Goal
Replace the current demo answer generator with a real visitor question flow powered by Lovable AI Gateway, while keeping the existing minimal Naat interface.

## Implementation
- Keep the existing question form and results page so visitors can submit from the homepage without a new account.
- Retrieve live supporting material server-side: use Brave Search when configured and a public Wikipedia search fallback otherwise.
- Send the question and retrieved excerpts to `openai/gpt-6-astra` through the AI Gateway Responses API.
- Require a concise bilingual answer format that only cites the supplied sources, then safely validate and map it into the current answer view.
- Preserve source links, provider status, loading, retry, and error states; remove demo-only answer behavior from the live path.
- Keep the gateway credential, prompts, and source retrieval fully server-side.

## Technical details
- Add the AI SDK and OpenAI adapter.
- Add request-local AI Gateway and run-ID helpers in server-only modules.
- Stream and consume the model response server-side, with required Responses options (`store: false`, reasoning enabled, encrypted reasoning included).
- Parse a compact tagged text contract defensively rather than trusting model-authored links or unconstrained JSON.
- Record the server-boundary decision in `AGENTS.md`.

## Verification
- Run a real question through the preview and confirm an AI-generated concise answer renders with clickable sources.
- Check server/runtime errors, desktop and mobile layout, and the latest build status.
