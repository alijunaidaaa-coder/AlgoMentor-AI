# AlgoMentor AI

A C++ data structures and algorithms learning application for the Nebius x NVIDIA Global AI Hackathon.

## Current scope: foundation and three algorithm lessons

- Responsive React + TypeScript + Vite homepage with plain CSS.
- Algorithms navigation with links to Bubble Sort, Selection Sort, and Binary Search; C++ AI Assistant remains a placeholder.
- Python FastAPI backend with `GET /api/health` returning `{"status":"ok"}`.
- Frontend connection check with a five-second timeout and a manual retry button.
- Bubble Sort lesson via **Algorithms**, with validated integer input, animated cells, reversible playback, speed controls, C++ line highlighting, and reviewed explanations.
- Selection Sort and iterative Binary Search lessons with the same controls, educational explanations, and input validation.

AI integration, authentication, and databases are future work. No API key is required. C++ references are display only and are never executed.

## Repository layout

```text
frontend/
  src/App.tsx             Homepage and connection status
  src/services/api.ts     Backend health request
  src/styles.css          Responsive styling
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
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 --env-file .env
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

All `VITE_*` values are public and embedded in the browser build. Never put credentials in them. The example files contain no credentials, and real `.env`/`.env.local` files are ignored by Git. No external AI requests or code submissions are made in this milestone.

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

Use Node.js 24 LTS for the frontend test command: the built-in Node test runner imports the pure TypeScript generator directly, without an additional test library. `npm test` runs algorithm/input-validation tests and then `npm run build`: TypeScript checks followed by a production Vite build into `frontend/dist/`. These are not browser interaction tests. Use `npm.cmd ci` with the committed `package-lock.json` for reproducible installations.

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
