# AlgoMentor AI

A C++ data structures and algorithms learning application for the Nebius x NVIDIA Global AI Hackathon.

## Current scope: three algorithm lessons and C++ assistant

- Responsive React + TypeScript + Vite homepage with plain CSS.
- Algorithms navigation with links to Bubble Sort, Selection Sort, and Binary Search, plus a dedicated C++ AI Assistant page.
- Python FastAPI backend with `GET /api/health` returning `{"status":"ok"}`.
- Frontend connection check with a five-second timeout and a manual retry button.
- Bubble Sort lesson via **Algorithms**, with validated integer input, animated cells, reversible playback, speed controls, C++ line highlighting, and reviewed explanations.
- Selection Sort and iterative Binary Search lessons with the same controls, educational explanations, and input validation.
- `POST /api/code/analyze` with an explicitly labeled offline demo and opt-in Nebius and Google Gemini adapters.
- Frontend C++ editor, action/question inputs, structured responses, prominent demo labeling, and safe error handling.

Authentication and databases are future work. No API key is required for demo mode or tests. Submitted C++ and lesson references are never compiled or executed.

## Repository layout

```text
frontend/
  src/App.tsx             Homepage and connection status
  src/services/api.ts     Backend health request
  src/styles.css          Responsive styling
  src/features/assistant/  Page, response view, contract validation, and request state
  src/services/api.ts       Shared health and analysis API calls
  tests/assistant.test.mjs  API, state, and React response-rendering tests
  tests/helpers/render.mjs  Uses the installed TypeScript compiler for TSX test rendering
  src/features/bubble-sort/  Pure step generator, lesson component, and lesson styles
  tests/bubbleSort.test.mjs  Generator and input-validation tests
  src/features/algorithms/   Shared playback, input parsing, types, and new lesson UI
  src/features/selection-sort/  Pure Selection Sort generator and C++ reference
  src/features/binary-search/   Pure Binary Search generator and C++ reference
  tests/selectionSort.test.mjs  Sorting correctness and step invariants
  tests/binarySearch.test.mjs   Search correctness, validation, and step invariants
  .env.example            Public frontend configuration
backend/
  app/main.py             FastAPI app and local CORS configuration
  app/assistant/          Schemas, configuration, prompts, providers, route, and request guards
  tests/test_analyze.py   Offline assistant and mocked-provider tests
  tests/test_health.py    Health and CORS tests
  requirements.txt        Runtime dependencies
  requirements-dev.txt    Runtime and test dependencies
  .env.example            Backend configuration
```

## Windows prerequisites

Use PowerShell, Python 3.11 or newer, and a supported Node.js LTS version (Node 22.12+ or Node 24 recommended). Vite 7 also supports Node 20.19+. Verify `python --version`, `node --version`, and `npm.cmd --version`. If Node is newly installed, reopen the terminal so PATH updates take effect.

Commands below start from the repository root (`D:\AI hackathon\AlgoMentor-AI`). Use two terminals to run the applications. `npm.cmd` avoids PowerShell's script execution policy issue with `npm.ps1`; direct Python executable paths avoid needing virtual environment activation.

## Backend setup and run (terminal 1)

Keep the existing `.venv`. Only if it does not already exist, create it with `python -m venv .venv`.

```powershell
cd "D:\AI hackathon\AlgoMentor-AI"
.\.venv\Scripts\python.exe -m pip install -r backend\requirements-dev.txt
Copy-Item backend\.env.example backend\.env
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 --env-file .env --no-proxy-headers
```

Copy the example only during initial setup; preserve an existing `.env` if already configured. The `--env-file .env` option loads the backend configuration before importing the app.

- Health: <http://127.0.0.1:8000/api/health>
- API documentation: <http://127.0.0.1:8000/docs>

## Frontend setup and run (terminal 2)

```powershell
cd "D:\AI hackathon\AlgoMentor-AI\frontend"
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open <http://localhost:5173>. Preserve an existing `.env.local` when repeating setup. Vite loads `.env.local` automatically; restart Vite after changing it. Port 5173 is fixed: if occupied, stop the conflicting process or intentionally update both the Vite port and backend CORS origins.

## Communication and configuration

The browser calls `${VITE_API_BASE_URL}/api/health` on load and when **Check connection** is selected. The base URL defaults to `http://127.0.0.1:8000`. A valid `{"status":"ok"}` response displays **Backend connected**; failed requests, unexpected responses, and timeouts display **Backend unavailable**. The homepage remains usable when the backend is stopped.

The backend permits browser requests from `http://localhost:5173` and `http://127.0.0.1:5173` by default. Set `CORS_ORIGINS` in `backend/.env` to a comma-separated list to change this. CORS controls which browser origins can read responses; it is not authentication. Development settings bind the API to the local machine.

All `VITE_*` values are public and embedded in the browser build. Never put credentials in them. The example files contain no credentials, and real `.env`/`.env.local` files are ignored by Git. The assistant frontend calls only the configured FastAPI backend. Demo mode makes no external calls; explicitly configured real providers receive submitted source and questions on the backend.

## C++ AI Assistant interface (Milestone 4B)

Start both applications using the Windows setup commands in this README, then select **C++ AI Assistant** in navigation or on the homepage. The dedicated page is also directly accessible at <http://localhost:5173/#assistant>. **Back to workspace**, the brand link, and **Algorithms** return to the lessons. The backend connection indicator remains visible on both views. Algorithm components stay mounted when visiting the assistant, preserving their input/playback state.

The multiline editor starts with a small C++ vector-summing example. Select **Explain**, **Debug**, or **Improve**, optionally enter a question, then submit. The form validates the backend's character/byte limits. While waiting, inputs and submission are disabled; a synchronous request guard also prevents duplicate calls. The browser uses a 70-second deadline to allow for the backend's maximum 60-second provider deadline and request-body handling. Leaving the assistant cancels the browser request and discards late responses; it does not guarantee cancellation of work already started by the backend/provider.

Responses show explanation, suspected issues, suggested improvements, complexity notes, and the exact submitted code/question in an expandable section. Demo results have an explicit **DEMO / MOCK — demonstration only** banner and never claim code-specific analysis. Metadata is checked before rendering; inconsistent demo flags, wrong actions, or malformed responses are rejected. Draft edits after a response do not relabel the old result; its submitted snapshot remains available. Code and response strings are escaped React text, with no HTML/Markdown execution, compiler, or evaluation facility.

Network, validation, rate-limit, provider, and timeout failures have distinct messages. Inputs are preserved for correction/retry. The frontend never displays raw upstream error bodies. The page supports labeled native form controls, keyboard navigation, loading/alert announcements, result/error focus, responsive textareas, and horizontally scrolling code. It uses the existing public API base URL configuration and requires no credentials or additional packages. Live provider setup is outside Milestone 4B; keep the backend in demo mode for local checks.

Manual browser checklist:

- Open the assistant via navigation, homepage link, and direct `#assistant` URL; check Back/Forward and return to each algorithm.
- Submit all three actions with/without a question; confirm the demo banner and all result sections.
- Submit blank/oversized inputs; stop the backend to verify connection errors and preserved drafts.
- Confirm the busy form prevents repeated submissions; navigate away during a pending request.
- Check keyboard-only use, focus after results/errors, narrow mobile layouts, editor scrolling, and the backend connection indicator.
- Confirm all three visualizers still play correctly. Real AI response quality is not validated by demo mode.

## Backend C++ assistant (Milestone 4A)

`POST /api/code/analyze` accepts JSON with required `code` and `action` (`explain`, `debug`, or `improve`), plus an optional `question` (string or null). Code must contain non-whitespace text and be at most 20,000 characters. Questions are limited to 2,000 characters. Extra fields and non-string code/questions are rejected. The raw JSON body is limited to 64,000 bytes, including streamed requests; large Unicode submissions can reach this byte limit before the character limit.

Try the endpoint through **POST /api/code/analyze → Try it out** in <http://127.0.0.1:8000/docs>, or use this PowerShell request while the backend is running:

```powershell
$analysisBody = @{ code = 'int main() { return 0; }'; action = 'explain'; question = 'What does return do?' } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/code/analyze' -Method Post -ContentType 'application/json' -Body $analysisBody
```

The structured response contains `explanation`, `suspected_issues` (list), `suggested_improvements` (list), `complexity_notes` (text or null), `action`, `mode`, `is_demo`, and `notice`. Output is data to display as text, not trusted HTML or instructions. Validation errors do not echo submitted input. Responses include `Cache-Control: no-store`.

### Safe demo configuration

`AI_PROVIDER=demo` is the default in the example configuration, even if a key happens to be present. Supported values are `demo`, `nebius`, and `gemini`. `AI_PROVIDER` takes precedence over legacy `AI_MODE`; when `AI_PROVIDER` is absent, `AI_MODE` still works. When both are absent, demo is selected. An empty or unknown explicit selector is a configuration error, not a fallback. The demo response explicitly says **DEMO / MOCK**, with `mode: "demo"` and `is_demo: true`. It is a fixed checklist and does not analyze the code. There is no automatic fallback between providers or from real analysis to demo. Use `backend/.env.example` as a template, preserving an existing private `.env` when updating configuration. Restart the backend after configuration changes; `--env-file .env` loads it before importing the app.

### Opt-in real Nebius configuration

In your private `backend/.env`, set `AI_PROVIDER=nebius`, `NEBIUS_API_KEY`, `NEBIUS_MODEL`, and `NEBIUS_BASE_URL`. Legacy `AI_MODE=nebius` still works if `AI_PROVIDER` is absent. There is **no default model ID or base URL**. Copy the exact NVIDIA Nemotron model ID and supported endpoint from your Nebius account's current catalog/playground or official account/region instructions. Do not paste credentials into chat, source files, shell commands, URLs, or any `VITE_*` variable. The key stays in the backend's environment and is used only in the outgoing Authorization header. Application code does not log keys, submitted code, questions, or raw upstream exceptions/responses. Avoid enabling HTTP wire tracing, request-body logging, or an external proxy that captures credentials.

### Google Gemini integration (Milestone 5)

The Gemini adapter uses the existing HTTPX dependency; no SDK or additional package is needed. The Nebius provider implementation is preserved unchanged. One authorized live C++ explanation succeeded on a confirmed Free-tier project, passed backend/frontend validation, and was then verified in the browser. The committed example still selects demo; private credentials and account configuration are not included.

To configure your own authorized live test, privately set these backend environment variables:

| Variable | Required value |
|---|---|
| `AI_PROVIDER` | `gemini` |
| `GEMINI_API_KEY` | Your private Google Gemini Developer API key |
| `GEMINI_MODEL` | Exact model ID verified for your Google account, supporting generateContent and structured JSON output |

There is no default or hardcoded real model ID. A bare ID or `models/<ID>` is accepted; URLs, query strings, and other path segments are rejected. Verify the current model in Google AI Studio or Google's model catalog rather than copying an old example ID. No `GEMINI_BASE_URL` or frontend key is used. Nebius credentials and billing are not required for Gemini; Google model access, quota, and any billing requirements depend on your Google account. Keep `AI_PROVIDER=demo` until a live test is explicitly intended. Set only the selected provider's credentials; keys remain backend-only and must never enter Git or `VITE_*` configuration.

Following Google's [generateContent reference](https://ai.google.dev/api/generate-content) and [API-key guidance](https://ai.google.dev/gemini-api/docs/api-key), requests go to the fixed HTTPS endpoint `https://generativelanguage.googleapis.com/v1beta/models/{ID}:generateContent`, using `x-goog-api-key` in a header, never in the URL. Shared educational instructions are sent as `systemInstruction`; the untrusted source/question JSON is sent in user `contents`. `generationConfig` sets one candidate, `maxOutputTokens`, JSON MIME type, and a basic JSON Schema derived from `AnalysisContent`. All existing Pydantic limits are enforced locally. See Google's [structured-output guide](https://ai.google.dev/gemini-api/docs/structured-output).

The adapter accepts only a complete `STOP` candidate with valid structured content. Blocked, truncated, malformed, oversized, or executable/tool outputs are rejected. Thought text is excluded from the answer. Errors use the existing safe 502/503/504 mappings without raw upstream bodies or exception details. The same overall deadline, token bounds, rate limiter, response-byte limit, no-redirect/no-retry policy, and no-code-execution behavior apply. Gemini output is also checked for reflected configured credentials.

The request fields and structured response fields remain unchanged. With approval, `gemini` was added to the existing `mode` enum in both backend and frontend validation; Gemini responses have `mode: "gemini"`, `is_demo: false`, and the existing AI-review notice. Existing `demo` and `nebius` values still work. No UI redesign or provider chooser was added.

Tests use only fake fixture credentials and HTTPX mock transports for all three actions, auth failures, timeouts, invalid/blocked output, thought handling, model validation, provider selection, legacy-selector compatibility, and rate limits. Before any real request, verify account/model eligibility and output-token behavior (including reasoning budgets), configure credentials privately, restart the backend, and explicitly authorize the small live test. Shared optional bounds remain `AI_MAX_OUTPUT_TOKENS`, `AI_TIMEOUT_SECONDS`, `AI_REQUESTS_PER_MINUTE`, and `AI_GLOBAL_REQUESTS_PER_MINUTE`.

The adapter sends OpenAI-compatible `POST {NEBIUS_BASE_URL}/chat/completions`. Nebius's [official Nemotron guide](https://nebius.com/services/token-factory/nemotron) documents the regional host `api.tokenfactory.us-central1.nebius.com` with a `/v1/` base; the [official inference API](https://api.tokenfactory.nebius.com/docs) documents `/v1/chat/completions` on `api.tokenfactory.nebius.com`. These are the only permitted HTTPS hosts, using a `/v1` base path (trailing slash accepted). Userinfo, explicit ports, query strings, fragments, and other hosts are rejected to prevent forwarding keys to an arbitrary URL. If your account requires another documented region, review and extend the allowlist deliberately. Documentation confirms API shape, not availability of a particular model for your account. No real provider call has been verified in this milestone.

Missing/unsafe real configuration returns 503 while `/api/health` continues to work. The adapter validates strict JSON content and requires a complete, non-refused response. Malformed output, unexpected fields/types, oversized text, truncation, or a reflected configured API key are rejected; provider text never controls response metadata. Separate system prompts cover each action, while source and questions are encoded in a separate untrusted JSON data message. Prompt isolation reduces instruction confusion; it cannot guarantee a model will obey every instruction. No execution tools, compiler, shell, filesystem access, or tool-calling facility are exposed to the model.

### Request and cost bounds

| Backend variable | Default | Permitted range |
|---|---|---|
| `AI_MAX_OUTPUT_TOKENS` | 1024 | 128–2048 |
| `AI_TIMEOUT_SECONDS` | 25 | 1–60 seconds |
| `AI_REQUESTS_PER_MINUTE` | 10 | 1–60 per client IP |
| `AI_GLOBAL_REQUESTS_PER_MINUTE` | 60 | 1–120 per process |

Token limits and deadlines are controlled by the server, not client request fields. There is a five-second request-body deadline and a 256,000-byte upstream response limit. The overall provider deadline also bounds a slow streaming response, rather than only idle socket time. No automatic retries, redirects, or environment-configured HTTP proxies are used. The structured output fields also have character/list limits. Invalid server settings fail startup with a generic configuration error rather than printing values.

The prototype uses a bounded, in-memory 60-second sliding-window limiter for analysis POSTs, including invalid attempts; OPTIONS preflight and health checks are excluded. It keeps at most 1024 client buckets. Limits return 429 with `Retry-After`. This is a **single-process prototype**, not authentication, a durable spending cap, or production abuse protection: restarts clear counters, multiple workers/replicas have independent counters, shared IPs share limits, and proxy trust affects client identity. The local run command disables proxy-header handling; behind a real trusted proxy, configure trusted forwarding deliberately. Before public live use, add an access gate, shared limits, provider-account spending controls, and deployment-level request limits. CORS alone does not prevent direct API calls.

| Status | Meaning |
|---|---|
| 408 / 413 | Request-body timeout / byte limit |
| 422 | Invalid JSON or request schema |
| 429 | Prototype analysis rate limit |
| 502 | Invalid/incomplete provider output or safe internal failure |
| 503 | Provider/configuration unavailable, including upstream authentication/rate errors |
| 504 | Provider timeout |

Before real integration, verify your account's model ID, region, credentials, JSON-output behavior (including reasoning/truncation behavior), token-limit semantics, response quality, and a small explicit live request. The frontend explains that real-mode code/questions are sent to the provider; confirm the user notice is appropriate before enabling live mode. Automated backend tests use demo data and HTTPX mock transports only—no real account, credentials, network, or AI accuracy claims.

### Dependencies

No new packages were installed for this milestone. `httpx` was already installed for tests and is now a runtime dependency; `pydantic`, already supplied through FastAPI, is declared explicitly as a runtime dependency. No OpenAI SDK, database, queue, or frontend dependency was added.

## Verification

Backend tests, from the repository root:

```powershell
cd "D:\AI hackathon\AlgoMentor-AI\backend"
..\.venv\Scripts\python.exe -m pytest
```

These verify the health response, both allowed local origins, and omission of CORS permission for an unconfigured origin. Tests isolate their CORS settings from the developer environment.

Frontend verification:

```powershell
cd "D:\AI hackathon\AlgoMentor-AI\frontend"
npm.cmd test
```

Use Node.js 24 LTS for the frontend test command: the built-in Node test runner imports TypeScript directly, without an additional test library. A small test loader uses the existing TypeScript compiler to render actual TSX components through React's existing server renderer. `npm test` runs algorithm tests, mocked-fetch API tests, request-state tests, and component-rendering tests, followed by `npm run build`: TypeScript checks and a production Vite build into `frontend/dist/`. These do not simulate browser DOM events, routing, layout, or assistive-technology behavior; use the manual checklist too. Use `npm.cmd ci` with the committed `package-lock.json` for reproducible installations.

## Bubble Sort lesson

Select **Algorithms** in the navigation or **Open Bubble Sort lesson** on the homepage. The default array is `5, -2, 0, 5, 1`. Enter 1–12 comma-separated integers between -99 and 99 and select **Load array** to start a new walkthrough. Invalid input preserves the loaded lesson and displays an error.

Use **Play**, **Pause**, **Next**, **Previous**, **Reset**, and the playback speed selector. Previous/Next pause automatic playback, Reset rewinds the loaded array, and Play stops at the final step. Cells retain unique identities even when values repeat, and horizontal scrolling keeps larger arrays usable on small screens. Reduced-motion preferences disable cell transitions.

The pure TypeScript generator produces deterministic, independent snapshots with the current values, item identities, compared indices, swap flag, explanation, C++ code line identifier, sorted suffix, and counters. Adjacent comparisons use strict `>` to preserve duplicate order. A pass without swaps exits early.

The reviewed C++ algorithm takes O(n) best-case time, O(n²) average/worst-case time, and O(1) auxiliary space. The teaching tool copies input and stores O(n²) snapshots of O(n) values/identities: O(n³) worst-case snapshot memory, separate from algorithm auxiliary space.

Manual lesson checks: navigate from the homepage, load negative/zero/duplicate/sorted inputs, check an invalid input, exercise every playback control and speed, confirm the matching C++ highlight, and check mobile scrolling and reduced motion. The backend connection indicator should still work independently of lesson playback.

## Selection Sort and Binary Search lessons

Use **Algorithms** to reach the lesson links, or open either lesson directly from the homepage. The two new lessons share `StepPlayer` and the established cell/C++ styling; Bubble Sort's generator and playback component remain unchanged. Each player runs independently. Loading valid input replaces that lesson's snapshots and resets its player/timer. Reset rewinds the loaded input; edits apply only when loaded.

Selection Sort accepts 1–12 integers from -99 to 99. It tracks the current minimum, comparisons, optional swaps, and the completed sorted prefix. It performs n(n − 1)/2 comparisons even for sorted input and at most n − 1 swaps. It is not stable: try `2, 2, 1`. Time is O(n²) for best/average/worst cases, with O(1) algorithm auxiliary space and O(n³) worst-case visualization snapshot storage.

Binary Search accepts 0–12 integers from -99 to 99 **already sorted in nondecreasing order**. Blank array input means an empty array. Enter a target integer in the same numeric range. Unsorted arrays produce a validation error and are never silently sorted. The player labels low/mid/high, marks discarded cells as `out`, and reports a matching index or not-found (`-1`). Duplicate matches need not be the first occurrence. The displayed comparison counter counts both `==` and `<` value comparisons from the C++ example.

The iterative search takes O(1) best time, O(log n) typical/worst time, and O(1) algorithm auxiliary space. Sortedness validation takes O(n) before searching. The teaching tool stores O(log n) full snapshots of O(n) data, for O(n log n) worst-case snapshot storage; this overhead is separate from algorithm auxiliary space. Empty and single-element searches take O(1) algorithm time.

New tests cover deterministic independent snapshots, unchanged inputs, C++ line mappings, minimum/settled-prefix invariants, exact selection comparison counts, search-range contraction, discarded-value correctness, bounds, duplicates, missing targets, empty/single-element arrays, numeric limits, and exhaustive small inputs. Manual browser checks still include playback and speed in each lesson, loading/resetting during playback, responsive/keyboard/reduced-motion behavior, Binary Search rejection of unsorted input, and the Bubble Sort/backend indicator regressions.

For a manual check, start both applications and confirm **Backend connected**. Stop the backend and click **Check connection** to see **Backend unavailable**, then restart it and retry. Check the navigation links, keyboard focus, and a narrow mobile layout. A production preview uses a different origin; if using `npm.cmd run preview`, explicitly add its origin to backend CORS configuration.

## Collaboration

Keep frontend and backend changes in this one repository. Use short feature branches, small pull requests, and teammate reviews. Run the backend tests and frontend build before merging. Do not commit virtual environments, dependencies, generated builds, or real environment files. Deployment and CI automation are outside this milestone.
