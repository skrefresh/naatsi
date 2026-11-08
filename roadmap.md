# Redesign roadmap

## Hostinger signed-in conversations
- [x] Verify local authenticated creation and inspect the deployed endpoint; local creation succeeds and Hostinger rejects missing credentials normally.
- [x] Add safe error codes across conversation creation buttons and server-side save-error codes.
- [ ] Identify and fix the Hostinger-only signed-in failure — blocked: runtime error or updated on-screen error code needed; authenticated Hostinger access is unavailable.

## Spanish and answer speed
- [x] Start each visit in Spanish and enforce Spanish for all new AI answers; public and signed-in English override questions returned Spanish.
- [x] Bound slow external providers, keep independent cross-checks, and verify response times: public test fell from 52.4s to 31.4s; saved chat completed in 26.4s and restored after reload. Provider timeouts can reduce source coverage; speed varies by request.

## Hostinger startup recovery
- [x] Reproduce the EEXIST input-stream import failure and add a narrow Node startup safeguard.
- [x] Verify the safeguard (three tests and wrapper import check) and package updated source with required startup settings.
- [x] Confirm Hostinger deployment — user confirmed the latest build works.

## Complete accounts
- [x] Complete signup, confirmation, sign-in and password recovery; email confirmation delivery still requires a real inbox check.
- [x] Add editable profile, avatar, preferences and password settings.
- [x] Complete saved chat management and verify account-to-chat journey, real answer restoration and sign-out privacy.

## White AI workspace and private conversations
- [x] Apply a white theme across every page and restore light-surface logos.
- [x] Replace the entry-level search box with a professional multiline composer and focused workspace.
- [x] Add private account-saved conversation list and dedicated conversation pages.
- [x] Move final synthesis to direct OpenAI and remove visible judge roles/options.
- [x] Verify real answers, saved-thread restoration, privacy and mobile layout.

## Full website redesign and administrator
- [x] Apply the dark living design to navigation, all content pages, search/results and account journey.
- [x] Place the supplied white logo on dark surfaces and update the favicon.
- [x] Create the requested account with the highest existing administrator permission and verify sign-in/access.
- [x] Verify the full public search journey and desktop/mobile page layouts.

## Living homepage
- [x] Add a public interactive 3D globe and reference-inspired animated homepage.
- [x] Verify globe motion, drag, zoom, search and mobile layout.

- [x] Establish the Ink & Lime minimal design system and shared shell.
- [x] Redesign the homepage around a focused search journey.
- [x] Redesign search/results, How it works, and About consistently.
- [x] Verify desktop/mobile presentation and the search flow.
- [x] Replace demo responses with concise, sourced AI Gateway answers.
- [x] Verify a live question end to end and confirm the build is healthy.

## October 13 UX and private analytics
- [x] Apply reference/document improvements to search, transparency, mobile results and navigation.
- [x] Add account profiles and server-authorized administrator access.
- [x] Build the interactive globe and all analytics views with honest unavailable/demo states.
- [x] Add the secure GA4 reports bridge and setup requirements.
- [ ] Connect GA4 measurement/report credentials and consent-aware tracking — blocked: analytics connection declined and service credentials unavailable.
- [x] Verify authenticated administrator sign-in and private analytics access end to end.
- [x] Verify public search, responsive layouts, legal links and signed-out access denial.

## Google and AI search review
- [x] Review published crawler access, rendering and Mexico keyword competition.
- [x] Add router-derived sitemap, public canonical URLs and accurate product metadata/content.
- [x] Verify sitemap, public rendered metadata, noindex exclusions and homepage-to-process navigation; three discovery tests pass.
