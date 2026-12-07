# Pixel Perfect View

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://naatsi.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3f31fa6b-7313-4f97-b889-709af2040186).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Answer providers

Naat answers with whichever model keys are set on the server. No single provider is required. Copy `import.env` to `.env`, fill at least one key, and leave the rest empty. Do not commit real keys.

Free tiers (model ids checked 6 Dec 2026; limits change):

| Key                  | Where to get it                                        | What Naat calls                                                                                                                                                     |
| -------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY`     | [Google AI Studio](https://aistudio.google.com/apikey) | `gemini-3.5-flash-lite` for fast answers, then `gemini-3.8-flash` for harder ones. Web grounding uses `gemini-3.5-flash-lite` (`GEMINI_GROUNDING_MODEL` overrides it). A 404 or 503 cools Gemini and the answer continues with the next provider. |
| `GROQ_API_KEY`       | [Groq console](https://console.groq.com/keys)          | `openai/gpt-oss-20b` (fast) and `openai/gpt-oss-120b`.                                                                                                              |
| `OPENROUTER_API_KEY` | [OpenRouter keys](https://openrouter.ai/keys)          | `:free` models, then the `openrouter/free` router. About 20 requests/minute and 50/day until the account has purchased credits.                                     |

Optional keys that are not a standing free tier:

| Key                    | Where to get it                                         | Notes                                                                                                                |
| ---------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `CEREBRAS_API_KEY`     | [Cerebras Cloud](https://cloud.cerebras.ai)             | Trial credits (about $5 for 30 days). Models: `qwen-3.8-27b`, `gpt-oss-120b`.                                        |
| `MISTRAL_API_KEY`      | [Mistral console](https://console.mistral.ai)           | Free mode no longer includes API calls. A prepaid balance or a paid plan is required. Model: `mistral-small-latest`. |
| `DEEPSEEK_API_KEY`     | [DeepSeek platform](https://platform.deepseek.com)      | Paid, inexpensive. Model: `deepseek-flash`.                                                                          |
| `OPENAI_API_KEY`       | [OpenAI API keys](https://platform.openai.com/api-keys) | Paid. Fast: `gpt-4o-mini`. Harder questions try `gpt-5.2`, then `gpt-4o-mini`.                                       |
| `BRAVE_SEARCH_API_KEY` | [Brave Search API](https://brave.com/search/api/)       | Optional web search. Without it, Naat searches DuckDuckGo (no key, Mexico Spanish) and Spanish Wikipedia.            |

GitHub Models was retired on 30 Jul 2026, so there is no GitHub key.

Simple questions use the fastest healthy model. Research questions ask several providers in parallel, then one other model writes the final answer. A provider that returns 429 or a run of errors is skipped for a short cooldown. If no key is set, the API responds in Spanish and does not mention a vendor.

## Hostinger

`npm run build` produces the Node server. On the host, run `node start.mjs` (or the patched `.output/server/index.mjs`). Apply database changes in Supabase before relying on them: the Node process does not run migrations.

Shared answers live in `public.shared_answers` (`drizzle/migrations/0004_shared_answers.sql`). In the Supabase SQL editor, run that file once. Anyone can read a row by its slug. Inserts happen only from the server, with the service role. If `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` is missing, or the table is not there yet, Naat still creates the link in process memory. Those links last until the process restarts.
