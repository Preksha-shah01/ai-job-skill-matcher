# SkillMatcher AI

Build a personal shortlist, compare your skills with each role and track applications from Saved to Offer or Closed. The five examples are fictional. Add your own jobs to compare real opportunities. The application does not scrape listings or submit applications.

## Run on Windows

Use Node.js 24, Python 3.13 and PowerShell. From the repository root, install once on a fresh checkout.

```powershell
npm.cmd ci --prefix client
npm.cmd ci --prefix server
python -m venv ml-service/.venv
./ml-service/.venv/Scripts/python.exe -m pip install -r ml-service/requirements.txt
```

For each session run the following command.

```powershell
./Start-SkillMatcher.ps1
```

Open http://127.0.0.1:3000 after the terminal prints “SkillMatcher running”. Use that exact host for the origin check. Ctrl+C stops the launcher. The first run downloads MongoDB 8.0.17 (about 756 MB on Windows). The local database runs on loopback without access control and stores records in server/.mongo. Use a trusted development computer and dummy data. Restarting signs you out but retains the accounts and jobs. Leave server/.env absent for default local use.

For React hot reload, start FastAPI from ml-service with `.venv/Scripts/python.exe -m uvicorn main:app`. In another terminal set `$env:APP_ORIGIN = 'http://localhost:5173'` and run `npm.cmd run dev --prefix server` from the root. Run `npm.cmd run dev --prefix client` in a third terminal. Vite proxies /api to Express. Avoid running the combined launcher at the same time.

## Five-minute demonstration

1. Register with a test email and a unique test password of 12–128 characters.
2. Open Profile. Enter Python, SQL, React, Git. Alternatively import a UTF-8 TXT or text-based PDF and correct the suggestions before saving. Maximum 1 MB and five PDF pages. Scanned images need OCR elsewhere.
3. Find Backend Engineer. Python, SQL and Git cover three of four requirements. Docker is missing, so coverage is 75%. Add Docker and save again to see 100%.
4. Add a private role, edit its application stage, filter to My jobs, then search for a location or stage. Changes to filters also update the summary and learning focus.
5. Sign out and confirm that visiting /dashboard returns you to sign-in.

## Architecture and learning guide

React → Express → MongoDB for persistence. Express → private FastAPI for matching and document parsing. The browser only communicates with the same-origin API.

- **Forms** in client/src/components/AuthForm.jsx use React state as the source of each input value. The submit handler prevents a page reload and waits for the server. Passwords never enter browser storage in application code.
- **Sessions** in server/app.js use a random salt and asynchronous scrypt for password verification. Successful authentication regenerates the session ID. MongoDB stores the session and the browser gets an HTTP-only cookie. The API checks the request origin on writes and scopes job queries to the session owner. The React route guard handles navigation.
- **Models** in server/models.js separate MongoDB persistence from Zod request validation. Profile fields other than skills provide personal context and do not change scores.
- **Matching** in ml-service/main.py normalizes case, whitespace and selected aliases, then counts distinct requirements. Empty requirements score zero. Binary TF-IDF cosine similarity breaks rounded percentage ties by emphasizing rarer skills. This deterministic ranking has no trained model or accuracy claim. Skill extraction uses a small vocabulary and can miss terms or read a negated skill as present. The dashboard suggests the most frequent missing skill across visible roles.
- **Data flow** in client/src/pages/Dashboard.jsx fetches rankings after a save. Search and filters operate on the returned list.

## HTTP endpoints

| Method and path | Purpose |
| --- | --- |
| GET /api/health | Database connection status |
| POST /api/register | Name, email and password. Creates session |
| POST /api/login, POST /api/logout | Start or end session |
| GET or PUT /api/me | Current profile. Send name, skills array, education, experience, interests and preferences on update |
| POST /api/resume | Raw application/pdf or text/plain. Returns suggested skills without saving the upload |
| GET /api/jobs | Ranked examples and private jobs with matched and missing skills |
| POST /api/jobs, PUT /api/jobs/:id | Title, company, location, skills array and optional status. Up to 200 private roles |
| DELETE /api/jobs/:id | Remove a private role |
| Internal GET /health, POST /match, POST /extract | FastAPI health, ranking and extraction |

## Verification

```powershell
npm.cmd run lint --prefix client
npm.cmd run build --prefix client
./ml-service/.venv/Scripts/python.exe -m unittest discover -s ml-service
./server/check.ps1
npm.cmd audit --prefix client
npm.cmd audit --prefix server
```

The Windows check starts a test matcher on 8019, uses isolated MongoDB instances and runs Node integration tests and headless Microsoft Edge on ports 3021 and 3022. GitHub Actions uses Chromium. A 403 on writes usually means the configured origin differs from the browser address. For a 503 check the FastAPI health endpoint and ML_URL.

## Deployment plan and remaining work

Build the client and install server production dependencies with `npm ci --omit=dev --prefix server`. Keep client/dist beside server. Start FastAPI with `python -m uvicorn main:app --host 127.0.0.1 --port 8000` from ml-service on the same machine, or use a private network and update ML_URL. Run `npm start --prefix server` behind exactly one trusted HTTPS reverse proxy that overwrites forwarded headers. Block direct public access to Node, FastAPI and MongoDB. Configure the variables in server/.env.example through the host secret manager. Use a database-specific authenticated MongoDB URI, a random secret of at least 32 bytes and an exact HTTPS APP_ORIGIN without a trailing slash. Never commit secrets.

Milestones 1–4 established the React app. Milestones 5–11 now support the local workflow. Milestones 12–14 include vocabulary extraction, ranking, full-stack integration and automated checks. Milestone 15 includes CI and this runbook. Public hosting is pending. Before accepting real résumés, isolate PDF parsing with resource limits, add monitoring, backup and retention controls, and review privacy and abuse protections. Further work includes password recovery, employer/admin roles, external listings, more accessibility coverage and ranking evaluation on labelled examples.
