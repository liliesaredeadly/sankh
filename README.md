# SANKH · शंख · শঙ্খ

Traditions, understood. Rituals, simplified.

## Hosted phone test

[Open SANKH](https://sankh.ayushpaul2612.chatgpt.site/) or [scan this QR code](docs/sankh-phone.png). Visitors can use the curated planner, reader and calendar without signing in. Use the ChatGPT sign-in link on a plan, reading or profile for Gemini notes and manual Supabase backup. To copy data between devices, use **Back up now** on the first device and **Restore backup** on the second while signed in to the same account. Data on localhost stays separate from the hosted site.

The hosted build uses [the Site worker](server/site.mjs), [the build step](server/build-site.mjs) and [a separate database policy](supabase/site-backups.sql). The managed Site supplies the signed-in identity. Only the server may set the database owner header and supply the deployment secret. The hosted build needs the Sites runtime secrets `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SANKH_BACKUP_TOKEN`. The last is a random deployment credential with only its digest stored in the hosted policy. Do not deploy this worker behind a server that trusts client-supplied identity headers. The private snapshot is per account, with no background upload. Sign-out leaves the device copy intact. The standalone Express build below uses Supabase email sign-in instead.

SANKH is a multilingual React and TypeScript application for preparing a home puja, working through a shopping list, reading Sanskrit and exploring festivals. Vite builds the app, Tailwind and local CSS style it, and Express serves the production site and optional Gemini API. No account or cloud credentials are needed to use the core features.

## Bengali and Hindi audio

Open [Live Shloka](https://sankh.ayushpaul2612.chatgpt.site/live?prayer=gayatri) and tap **Bengali** or **Hindi** to hear the displayed meaning. Playback pauses the microphone. Tap **Resume listening** when ready to chant again. In the library, choose a Bengali or Hindi meaning or select **Show all languages** and tap the play button beside a translation.

Set `ELEVENLABS_API_KEY` as a secret in the main Site’s environment variables. For a local server, use the ignored `.env` file. Redeploy the Site or restart the local server after a change. The key needs text-to-speech access only. Keep it out of client code and `VITE_` variables. You can change the narrator by setting `ELEVENLABS_VOICE_ID` to an API-enabled voice from your account. The current default is Sarah. [ElevenLabs lists December 31, 2026 as the retirement date for its original default voices](https://elevenlabs.io/docs/help-center/product/voices/my-voices/what-are-default-voices).

The public voice endpoint accepts only a known collection, prayer, line number and language. It sends the corresponding prepared meaning to ElevenLabs. A new synthesis uses account credits. Replays use bounded, temporary caches in the browser and server. Worker restarts can trigger another synthesis. If ElevenLabs is unavailable, SANKH tries a matching device voice and labels it accordingly.

## Run locally

Use Node.js 22.14 or newer and npm. Open a terminal in this directory.

```sh
npm ci
npm run dev
```

Open the address Vite prints, normally [localhost on port 5173](http://localhost:5173/). For the preview started during development use [127.0.0.1 on port 5173](http://127.0.0.1:5173/). Keep using the same address for your local data. Browsers isolate storage by scheme, hostname and port.

## Try the main flows

1. From Home, open the profile icon or **Make SANKH yours**. Select the interface language and preferred translation separately, set your family tradition and optionally enter your first name. New visitors can use the dashboard immediately. The initial settings are English, Bengali tradition and Kolkata dates. The header language menu is available on every page.
2. Choose **Plan a puja**. Try “Satyanarayana Puja at my home”, select Bengali or North Indian practice and set 1–500 participants. Creating the plan also saves it. Switch between the overview, shopping list and vidhi. Use **My pujas** on Home to return to an existing plan.
3. Buying a material, marking it at home, skipping an eligible optional item and editing a line price each update the totals. The initial rupee prices are estimates, not live market quotes. Each editable price covers the whole row. Prasad quantities scale with people. Ceremony supplies use household estimates. Add family-specific materials in the shopping list.
4. Search **Shlokas** by title, Sanskrit text, Bengali or Roman spelling. Try “वक्रतुण्ड महाकाय” or “ॐ”. Open a reading, change the meaning language, expand a word gloss and bookmark the entry. The reader keeps the meanings below each line. Audio uses installed synthetic voices where supported. A Sanskrit or Hindi voice is needed for the Sanskrit reader. Synthetic speech is a reading aid and may differ from traditional recitation.
5. Open **Calendar**. Select Kolkata or New Delhi, filter by tradition or vrat, pick a festival and tick preparation tasks. To receive an alert, download the event and open its `.ics` file in a calendar app. Check that the importing app supports alarms. Times use that calendar’s time zone. SANKH does not send push messages or emails for festivals.

## Content and scope

- [Planner data](src/planner/model.ts) contains Satyanarayana, Lakshmi, Ganesh and Saraswati, each with two regional variants, referenced preparation notes and recipes. [Vidhi](src/planner/Guide.tsx) separates common steps, regional and optional practices, and points for priest confirmation. These are household starting lists. Confirm the sequence, supplies and timings with a trusted family source or priest. Unsupported ceremonies prompt a choice from the available guides.
- [The reading library](src/shlokas/library.ts) contains 12 entries split into 36 reading units. Each entry names its source edition and links to the referenced Sanskrit text. Some entries are excerpts. SANKH’s glosses, transliterations, explanations and paraphrases are separate study aids. They have not received independent scholarly review. The search engine returns candidate matches and never completes missing text with a model.
- [The festival catalogue](src/calendar/catalog.ts) describes 23 festivals and observances. A [worker](src/calendar/panchang.worker.ts) runs [panchang-ts](https://dharmagya.app/docs/panchang-ts/festivals) for city coordinates and Indian Standard Time. It computes a rolling 90-day preview and a browser for the current and following calendar years. No festival date list is hardcoded. Calculated dates may differ from published calendars and family customs. The app links directly to the city and month in [Drik Panchang](https://www.drikpanchang.com/).
- [The local artwork and generation prompts](docs/artwork.md) document the original illustrations. Local fonts cover Latin, Devanagari and Bengali. The generated book artwork is decorative.

## Optional services

Copy [`.env.example`](.env.example) to `.env` in the project root and fill in only the services you plan to use. Restart development after changing variables. Never put server keys in `VITE_` variables. All such values are public in a production browser build.

### Supabase

1. In the intended Supabase project run [supabase/schema.sql](supabase/schema.sql) once in the SQL Editor. It creates a private-by-policy `public.sankh_backups` table with a one-row-per-account primary key, a JSON size limit, authenticated grants, and row-level policies for the owner.
2. Enable email authentication and use the default confirmation link template. Set the site URL and allow the exact `/profile` redirect for each app origin, for example `http://127.0.0.1:5173/profile` and the production HTTPS address. Open the sign-in link in the same browser that requested it for the PKCE exchange. See [Supabase email sign-in](https://supabase.com/docs/reference/javascript/auth-signinwithotp) and [API grants and RLS](https://supabase.com/docs/guides/api/securing-your-api).
3. Supply `VITE_SUPABASE_URL` and the project’s `VITE_SUPABASE_PUBLISHABLE_KEY` beginning with `sb_publishable_`. Rebuild for production. A service role key is never required.
4. In the profile, sign in and use **Back up now** or **Restore backup**. One manual snapshot up to 1 MiB covers preferences, plans, material statuses, custom items, prices, progress, bookmarks, history and calendar settings. Restore validates the data before asking to replace the browser copy. Cloud backup is manual. Signing out retains local data, including on a shared device.

The [shared store](src/shared.tsx) uses `localStorage` under `sankh.v1`. Clearing site data removes the browser copy. Avoid storing sensitive personal details. All app artwork is packaged locally, so no Supabase Storage bucket is required.

### Gemini

Set `GEMINI_API_KEY` in the Node server environment. Optionally set `GEMINI_MODEL` to a model your account can use with [structured output](https://ai.google.dev/gemini-api/docs/generate-content/structured-output). The default is `gemini-3.5-flash-lite`.

- `GET /api/status` reports a boolean configuration flag. Without a key SANKH uses the local recipes, guides and explanations. It makes no external AI request.
- With a key, **Generate with AI** appears on plan and reading detail pages. The server sends the chosen entry to Gemini only when requested. Plan context includes the selected ceremony, tradition, headcount, prasad and standard item names, quantities and statuses. It omits names, custom items, typed search text and prices. Reading context includes the passage, source and selected meaning.
- [The API](server/api.mjs) validates modes, languages and length, requests structured notes, and checks the response. AI suggestions never change the source, checklist or ritual record. Failure keeps the original content available and offers a retry.
- The endpoint is available to visitors and uses an in-memory limit of eight requests per minute per client IP. Before exposing a paid key publicly, set provider quotas and apply deployment-level abuse controls. A proxy or multi-instance host should enforce a shared rate limit with correctly configured client addresses.

## Production

```sh
npm ci
npm run build
npm start
```

The Node entry point serves `dist/`, handles direct navigation to app routes, and mounts `/api` on the same origin. Open [the production preview](http://127.0.0.1:4173/) locally. Set `HOST=0.0.0.0` on a container host that requires an external bind and use its assigned `PORT`. Use HTTPS in production. Configure the two public Supabase variables at build time and the Gemini secret at runtime. A static-only deployment needs an SPA fallback to `index.html` and a separately routed API for Gemini.

## Verification

```sh
npm test
npm run build
npm run test:e2e
```

The unit tests use Node’s TypeScript stripping, simulated Gemini responses and a local in-memory PostgreSQL instance through PGlite. They do not use a remote account. The browser suite uses installed Chrome and Playwright. Set `TEST_BROWSER=msedge` for Edge, or install Chromium with `npx playwright install chromium` and set `TEST_BROWSER=chromium`. Playwright starts a dev server when needed. To test a running production instance set `TEST_URL=http://127.0.0.1:4173`.

The browser tests cover desktop and phone layouts, script rendering, saved preferences, multilingual search, pricing, progress, calendar downloads, and simulated AI error recovery. Live sign-in, email delivery, cloud round trips and real model output need the corresponding project credentials.
