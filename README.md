# SANKH · शंख · শঙ্খ

Traditions, understood. Rituals, simplified.

**[liliesaredeadly](https://github.com/liliesaredeadly)** · [Open or install SANKH](https://sankh.vercel.app/) · [Live Shloka](https://sankh.vercel.app/live) · [Ask Gemini](https://sankh.vercel.app/shlokas)

## What's new

- Identify a chant by voice, including works outside the built-in collection. Use **Meaning** to choose the language of Gemini’s explanation.
- Explore 49 built-in readings including all 18 Bhagavad Gita chapters. Use **Ask Gemini** to interpret a longer passage, request a language or compare regional traditions.
- Install SANKH on your phone. Scan the code with your phone camera or open the app link above.

<a href="https://sankh.vercel.app/"><img src="docs/install.png" width="160" alt="Scan to open SANKH on your phone"></a>

## Optional ChatGPT Sites deployment

Visitors can use the curated planner, reader and calendar without signing in. Use the ChatGPT sign-in link on a plan, reading or profile for Gemini notes and manual Supabase backup. To copy data between devices, use **Back up now** on the first device and **Restore backup** on the second while signed in to the same account. Data on localhost stays separate from the hosted site.

The hosted build uses [the Site worker](server/site.mjs), [the build step](server/build-site.mjs) and [a separate database policy](supabase/site-backups.sql). The managed Site supplies the signed-in identity. Only the server may set the database owner header and supply the deployment secret. The hosted build needs the Sites runtime secrets `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SANKH_BACKUP_TOKEN`. The last is a random deployment credential with only its digest stored in the hosted policy. Do not deploy this worker behind a server that trusts client-supplied identity headers. The private snapshot is per account, with no background upload. Sign-out leaves the device copy intact. The standalone Express build below uses Supabase email sign-in instead.

SANKH is a multilingual React and TypeScript application for preparing a home puja, working through a shopping list, reading Sanskrit and exploring festivals. Vite builds the app, Tailwind and local CSS style it, and Express serves the production site and optional Gemini API. No account or cloud credentials are needed to use the core features.

## Live Shloka

Open [Live Shloka](https://sankh.vercel.app/live). Search by title, a phrase, or a Gita reference such as `18.66`, `गीता १८.६६` or `গীতা ১৮.৬৬`. Use **All lines** to start in the middle of a work. The arrows still work without a microphone. Every reading in the Shlokas library also links to Live.

Choose a **Meaning** language, select **Gemini AI**, tap **Identify by chanting** and chant a distinctive line. A built-in match opens at the relevant line. For other works Gemini can suggest a title and explain the words it hears. Shared lines may match multiple versions. Unclear audio may need another line. Pause to read the result or change the language. Verify suggested titles, traditions and interpretations against your edition.

With **Browser**, identification searches the selected readings using the browser speech service. To follow a specific text in either mode, select it and tap **Start listening**. This feature does not assess pronunciation, Vedic pitch or ritual correctness.

**Tradition** and **Text language** filter the collection. They are independent of the interface, translation and browser speech language. Tradition labels are browsing aids. A text can be used in several communities. Where editions differ, choose the recitation from the menu above the verse. For example, the Maha Mantra offers the [Krishna-first recitation](https://iskcon.org/what-is-iskcon/) and [Rama-first reading](https://vedicscriptures.github.io/docs/upanishads/kali-santarana/).

### Coverage and sources

- The [Live catalogue](src/live/catalog.ts) includes the 12 library readings, four additional versions, [six longer hymns](src/live/hymns.js), [nine regional excerpts](src/live/regional.js) and all 18 chapters of the [Bhagavad Gita](src/live/gita.js). This totals 49 entries and 1,803 chant lines. Some entries overlap. The selection is open-ended and does not represent every lineage or oral tradition.
- Gita readings use the [Anvaya Gītā Sanskrit text](https://github.com/cancelei-org/anvaya-gita) and [Annie Besant’s 1922 English translation](https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)). This edition counts Arjuna’s question at 13.1, for a total of 701 numbered verses. The English meaning applies to the whole verse and stays visible across its lines. [Import notes and numbering adjustments](scripts/import-gita.mjs) document the sources. The data ships with the application.
- Regional excerpts include Tamil, Marathi, Bengali, Awadhi, Odia, Kannada, Telugu and Gujarati texts. The longer hymns and excerpts include Roman readings and original English, Bengali and Hindi study glosses. They need independent language and tradition review. The 23-language prepared meanings cover the original 36 library units. Other readings show the available meaning, with optional Gemini notes where configured.

### Bring a family or regional version

Choose **Add my version** and enter a title, optional tradition and the chant in its original order. Use one phrase per line and repeat each refrain where you sing it. Add a personal meaning with `::` after a line if desired. Each saved entry supports up to 500 lines and 50,000 characters. Divide longer works into sections. You can edit or remove an entry on its reading page.

**Find a text on Wikisource** offers a separate, optional search in 14 [Wikisource editions](https://wikisource.org/wiki/Main_Page). Search in the original script where possible. A few common Roman titles have Devanagari search aliases. Only an explicit search sends the search terms to the selected Wikisource. Selecting a result retrieves that page. Review the plain text, remove headings or commentary, and compare the linked edition before saving. Page formatting varies, and some texts need manual copying. Saved imports include the original revision link for attribution.

Personal versions stay in the current browser under `sankh.live.personal.v1`, outside manual cloud snapshots. Clearing site data removes them. SANKH never sends those saved texts to its voice or AI services. The browser’s speech service may process microphone audio remotely. Speech language availability depends on the device. Awadhi defaults to Hindi recognition.

Gemini identification sends five-second audio clips, the chosen meaning language and up to two recent transcript fragments to the recognition endpoint. Following a selected built-in reading uses three-second clips. Changing the meaning language after identification can send the recognized words and suggested title to Ask Gemini for a new explanation. SANKH does not save recordings or transcripts. Generated text never changes the source reading.

## Bengali and Hindi audio

Open [Live Shloka locally](http://127.0.0.1:5173/live?prayer=gayatri) and tap **Bengali** or **Hindi** to hear the displayed meaning. Playback pauses the microphone. Tap **Resume listening** when ready to chant again. In the library, choose a Bengali or Hindi meaning or select **Show all languages** and tap the play button beside a translation.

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
2. Choose **Plan a puja**. Try “Satyanarayana Puja at my home”, choose a tradition or your own family practice and set 1–500 participants. Creating the plan also saves it. Switch between the overview, shopping list and vidhi. Use **My pujas** on Home to return to an existing plan.
3. Buying a material, marking it at home, skipping an eligible optional item and editing a line price each update the totals. The initial rupee prices are estimates, not live market quotes. Each editable price covers the whole row. Prasad quantities scale with people. Ceremony supplies use household estimates. Add family-specific materials in the shopping list.
4. Search **Shlokas** by a local title, Sanskrit text or Roman spelling. Try “वक्रतुण्ड महाकाय” or “ॐ”. Open a reading, change the meaning language, expand a word gloss and bookmark the entry. The reader keeps the meanings below each line. A Sanskrit or Hindi device voice is needed for the Sanskrit reader. Synthetic speech is a reading aid and may differ from traditional recitation.
5. Open **Calendar**. Choose one of [11 cities](src/calendar/locations.ts), filter by tradition or vrat, pick a festival and tick preparation tasks. A tradition suggests a city until you select one yourself. To receive an alert, download the event and open its `.ics` file in a calendar app. Check that the importing app supports alarms. Times use that calendar’s time zone. SANKH does not send push messages or emails for festivals.

## Languages

Use the header menu to search by native or English name. **Profile** lets you choose a different language for shloka meanings. The [language list](src/languages.ts) includes English and all 22 languages in the Eighth Schedule of India's Constitution. These are Assamese, Bengali, Bodo, Dogri, Gujarati, Hindi, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu and Urdu. Kashmiri, Sindhi and Urdu use right-to-left layouts. For additional scripts, font coverage depends on the device.

[Local text packs](src/translations/) cover core navigation and settings, puja and tradition choices, ritual steps, shopping labels and festival names. [Reading translations](src/shlokas/meanings.ts) cover all 36 reading units. Switching languages needs no translation service. Some longer explanations, festival tasks, recipes, word glosses and secondary controls still use English. Meaning audio through the optional voice service is limited to Bengali and Hindi. The new translations are drafts that need native-speaker review.

## Content and scope

- [Planner data](src/planner/model.ts) covers Satyanarayana, Lakshmi, Ganesh, Saraswati, Shiva, Rama, Krishna, Durga, Hanuman, Jagannath, Vishnu and Surya. Each guide combines the ceremony with a Bengali, North Indian, Assamese, Odia, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayali, Punjabi or family practice option. [Vidhi](src/planner/Guide.tsx) distinguishes shared steps, regional suggestions, optional practices and points for priest confirmation. These are household starting lists. Customs can vary within each region. Confirm the sequence, supplies and timings with a trusted family source or priest.
- [The reading library](src/shlokas/library.ts) contains 12 entries split into 36 reading units. Each entry names its source edition and links to the referenced Sanskrit text. Some entries are excerpts. SANKH’s glosses, transliterations, explanations and paraphrases are separate study aids. They have not received independent scholarly review. The search engine returns candidate matches and never completes missing text with a model.
- [The festival catalogue](src/calendar/catalog.ts) describes 33 festivals and observances, including Pongal, Magh Bihu, Ugadi, Vishu, Onam and Raja Sankranti. A [worker](src/calendar/panchang.worker.ts) runs [panchang-ts](https://dharmagya.app/docs/panchang-ts/festivals) for city coordinates and Indian Standard Time. It computes a rolling 90-day preview and a browser for the current and following calendar years. Calculated dates may differ from published calendars and family customs. Check your city and month on [Drik Panchang](https://www.drikpanchang.com/). Kolkata and New Delhi have direct calendar links.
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
- **Ask Gemini** in Shloka Explorer uses the same server key and model. Typing filters the short readings locally. **Long passage** accepts up to 12,000 characters. Choose **Reply language** to set the language independently of the interface, or leave it on **Automatic**. Describe a particular tradition or compare versions in the question. Only submitting sends the question, language preferences, compact built-in catalogue and relevant excerpts to Gemini through `POST /api/explore-shlokas`. Personal readings are never included automatically.
- [Passage lookup](server/explore-catalog.mjs) searches all built-in Live readings for titles, variants, phrases and Gita references. A response can show up to three passages. The app supplies original text, romanization and edition links from its own records. **Open in Live Shloka** starts at the selected line. For other works Gemini can interpret a title or pasted text. Its interpretations and suggested excerpts require checking against an edition. **Find in Live Shloka** prefills a Wikisource lookup where supported. A separate tap runs the search.
- With a key, **Generate with AI** appears on plan and reading detail pages. The server sends the chosen entry to Gemini only when requested. Plan context includes the selected ceremony, tradition, headcount, prasad and standard item names, quantities and statuses. It omits names, custom items, typed search text and prices. Reading context includes the passage, source and selected meaning.
- [The API](server/api.mjs) validates modes, languages and length, requests structured notes, and checks the response. AI suggestions never change the source, checklist or ritual record. Failure keeps the original content available and offers a retry.
- The endpoint is available to visitors and uses an in-memory limit of eight requests per minute per client IP. Before exposing a paid key publicly, set provider quotas and apply deployment-level abuse controls. A proxy or multi-instance host should enforce a shared rate limit with correctly configured client addresses.

## Install SANKH on a phone

Open the HTTPS deployment on the phone and tap **Install SANKH** on Home or in Profile. On iPhone or iPad, open the link in Safari, tap **Share**, choose **Add to Home Screen**, enable **Open as Web App** if offered and tap **Add**. On Android, use the install prompt or Chrome’s menu and choose **Install** or **Add to Home screen**.

The first online visit downloads the app, fonts, illustrations, calendar, readings and Live Shloka catalogue. Let that visit finish before going offline. The production service worker stores only build assets. Microphone recognition may depend on the browser’s speech provider. Online search, server voices, AI notes and cloud backups require a network connection. Local plans and personal readings belong to each browser or installed app on its own origin. They do not automatically move over from the ChatGPT-hosted domain.

SANKH checks for releases at startup, when you return to the app or reconnect, and every five minutes while the app is visible. A complete new release reloads an idle Home screen automatically. On other screens, finish your chant or save any edits before choosing **Reload to update**. You can also return to Home. Your local plans and saved readings stay on the device. If you installed an earlier version, close and reopen it while online once to pick up the new updater.

## Vercel

The [GitHub repository](https://github.com/liliesaredeadly/sankh) is linked to the Vercel project `sankh`. Push or merge into `main` to update [the production app](https://sankh.vercel.app/) after a successful build. Other branches are for previews. Check the commit and build status in Vercel's **Deployments** tab. Keep provider credentials in the project's Production environment. No Vercel token is needed in this repository.

To verify a release, compare the latest `main` commit with the active production deployment in [Vercel](https://vercel.com/liliesaredeadly/sankh/deployments). Check that [API status](https://sankh.vercel.app/api/status) returns JSON. Only changes to the installed app's files trigger a refresh. Server-only changes take effect on the next online request.

### Manual deployment

Use the main project root. [Vercel configuration](vercel.json) builds the Vite application and runs the [same packaging script](scripts/package-vercel.mjs) for Git and CLI deployments. It bundles the [Node function](server/vercel.mjs) with the shared TypeScript data, checks that the handler loads, and writes the API and deep-link routes to the Vercel build output. This deployment uses standalone Supabase email sign-in. Leave `VITE_SANKH_SITE` unset. Never forward ChatGPT Sites identity headers as proof of a user’s identity.

1. Sign in with the Vercel CLI, select the intended team, and link the project. Configure the optional provider keys in **Settings → Environment Variables** for Production. Only the Supabase URL and publishable key may use the `VITE_` prefix. Check the Supabase redirect allowlist for the new HTTPS profile URL.
2. Run `vercel deploy --prod` from the project root. Keep the environment files, test fixtures, local outputs and the separate Live prototype out of the upload with [the ignore list](.vercelignore).
3. To deploy a locally compiled bundle instead, run `npm run build`, then `node scripts/package-vercel.mjs` and use `vercel deploy --prod --prebuilt` from `.cache/vercel-release/sankh` linked to the intended project. This packages only static build files and the Node function. Server credentials must be set on Vercel.
4. Set `TEST_PWA=1` and `TEST_URL` to the production origin to run `npx playwright test tests/pwa.spec.ts`. This checks the manifest, icon dimensions, API and offline navigation.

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

After `npm run build`, set `TEST_UPDATES=1` and run `npx playwright test tests/app-updates.spec.ts`. These tests serve two releases locally, take the browser offline and reconnect it, and verify that a pending update preserves an unfinished passage.
