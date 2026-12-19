# SkillMatcher

**Compare job requirements with your skills, find recurring gaps, and track your applications in one place.**

SkillMatcher is a full-stack web application for job seekers. Add the roles you’re considering, build a skills profile, and see exactly which requirements you meet for each role. Every match includes a percentage and two lists showing what you already know and what you might want to learn.

For example, a backend role that requires Python, SQL, Docker, and Git scores **75%** for someone who knows Python, SQL, and Git. The dashboard identifies Docker as the missing skill. If Docker also comes up across several shortlisted roles, that gives you a concrete reason to prioritize it.

**Project status** · Working local MVP with automated tests and GitHub Actions. Public hosting is pending.

[Features](#features) · [Matching](#how-matching-works) · [Architecture](#architecture) · [Setup](#getting-started) · [API](#api-reference) · [Testing](#testing) · [Roadmap](#roadmap)

## Product preview

The screenshots show the [redesigned interface in PR #6](https://github.com/Preksha-shah01/ai-job-skill-matcher/pull/6). The dashboard uses illustrative profile data and fictional jobs.

![SkillMatcher landing page with a mountain landscape and a link to build a profile](docs/screenshots/desktop.png)

<details>
<summary>View the dashboard and mobile layout</summary>

### Job comparison dashboard

![Ranked jobs with skill coverage bars, matched skills, missing requirements and filters](docs/screenshots/dashboard.png)

### Mobile landing page

<img src="docs/screenshots/phone.png" width="320" alt="SkillMatcher landing page on a narrow phone screen">

</details>

## Features

| Area | What you can do |
| --- | --- |
| Account | Register, sign in, return to an active session, and sign out. |
| Profile | Record your skills, education, experience, interests, and career preferences. |
| Résumé import | Upload a TXT or PDF file, review suggested skills, and edit them before saving. |
| Job shortlist | Create, update, and delete up to 200 private roles. Explore five fictional sample roles without entering job details. |
| Search and filters | Search by role, company, location, skill, or application stage. Switch between all roles, personal jobs, and examples. |
| Recommendations | Compare ranked roles, inspect matched and missing skills, and spot gaps shared by multiple visible jobs. |
| Application tracking | Update a personal job’s status to Saved, Applied, Interview, Offer, or Closed. |

You enter job requirements yourself. SkillMatcher does not fetch live vacancies or submit applications to employers.

## How matching works

The Python service ranks each role against the skills saved in your profile. Education, experience, interests, and preferences are available for personal reference. They currently have no effect on the score.

### 1. Normalize skills

The service trims extra whitespace, standardizes capitalization, and resolves selected aliases such as `JS` → `JavaScript` and `React.js` → `React`. Each distinct requirement counts once.

### 2. Calculate coverage

```text
Coverage = 100 × number of matched requirements / number of distinct requirements
```

| Example | Backend Engineer |
| --- | --- |
| Profile skills | Python, SQL, React, Git |
| Required skills | Python, SQL, Docker, Git |
| Matched | Python, SQL, Git |
| Missing | Docker |
| Coverage | 3 ÷ 4 × 100 = **75%** |

Extra skills such as React do not lower coverage. Each requirement carries equal weight. The service rounds the result to a whole percentage and returns zero for an empty requirement list. The job form requires at least one skill.

### 3. Break ties

When roles have the same rounded coverage, the service compares their skill sets with the profile using **TF-IDF and cosine similarity**. Each skill is either present or absent. A skill required by fewer jobs in the comparison set receives more weight. This can change the order of tied roles while leaving the displayed percentages unchanged.

### 4. Interpret the results

A score of 75% means the profile contains three quarters of the listed skills. It says nothing about proficiency, interview likelihood, or the employer’s hiring decision. The current engine uses deterministic rules and statistical weighting. It has no trained prediction model or measured hiring accuracy.

Search filters change the visible dashboard totals and learning focus. They do not recalculate a role’s coverage.

## Architecture

```mermaid
flowchart LR
    A["React web client"] -->|"Same-origin REST requests"| B["Express API"]
    B -->|"Users, jobs and sessions"| C[("MongoDB")]
    B -->|"Skill lists or résumé bytes"| D["FastAPI service"]
    D -->|"Ranked matches or suggested skills"| B
```

Express serves the built frontend and handles browser requests. It checks the session, loads the signed-in user’s data, and calls FastAPI when a request needs matching or extraction. For ranking, the Python service receives profile skills, job IDs, and required skills. It does not need the user’s name, email, or password.

| Layer | Technologies | Responsibility |
| --- | --- | --- |
| Web client | React 19, React Router, Vite, Tailwind CSS 4 | Forms, protected navigation, filters, and job comparisons |
| API | Node.js 24, Express 5, Zod | Authentication, input validation, authorization, and application logic |
| Storage | MongoDB, Mongoose, connect-mongo | Accounts, profiles, private jobs, and server-side sessions |
| Matching | Python 3.13, FastAPI, Uvicorn, pypdf | Résumé text extraction, skill normalization, scoring, and ranking |
| Quality checks | ESLint, Node test runner, Python unittest, Playwright, GitHub Actions | Lint, build, algorithm tests, API integration, and browser workflows |

### Repository structure

```text
ai-job-skill-matcher/
├── client/
│   └── src/
│       ├── components/       Shared forms, navigation and illustration
│       ├── layouts/          Shared application layout
│       ├── pages/            Home, authentication, profile, dashboard and 404
│       ├── App.jsx           Routing and session restoration
│       └── api.js            Browser requests and response handling
├── server/
│   ├── app.js                Express routes, sessions and middleware
│   ├── models.js             Database models, validation and sample roles
│   ├── local.js              Local and test MongoDB instances
│   ├── dev.js                Local server entry point
│   ├── index.js              Production server entry point
│   ├── test.js               API integration tests
│   ├── e2e.js                Playwright browser tests
│   └── check.ps1             Windows integration and browser test runner
├── ml-service/
│   ├── main.py               Matching and extraction endpoints
│   ├── test_main.py          Ranking and extraction tests
│   └── requirements.txt      Pinned Python dependencies
├── .github/workflows/checks.yml
└── Start-SkillMatcher.ps1    Windows launcher
```

## Getting started

The instructions below use Windows PowerShell. Install Git, Node.js 24 with npm, and Python 3.13. The Windows browser tests also require Microsoft Edge.

### 1. Clone the repository

Skip this step if you already have a local checkout. Open PowerShell in the repository root.

```powershell
git clone https://github.com/Preksha-shah01/ai-job-skill-matcher.git
Set-Location ai-job-skill-matcher
```

### 2. Install dependencies

```powershell
npm.cmd ci --prefix client
npm.cmd ci --prefix server
python -m venv ml-service/.venv
./ml-service/.venv/Scripts/python.exe -m pip install -r ml-service/requirements.txt
```

The npm commands install the versions recorded in each lockfile. The virtual environment keeps the matching service’s Python packages separate from other projects.

### 3. Start the application

```powershell
./Start-SkillMatcher.ps1
```

The launcher builds the React client, starts FastAPI on port 8000, checks its health, and starts Express with a local MongoDB instance. The first launch may download approximately 756 MB for MongoDB 8.0.17 on Windows. No separate MongoDB installation or cloud account is required.

When the terminal prints `SkillMatcher running`, open **[http://127.0.0.1:3000](http://127.0.0.1:3000)**. Use that exact address because the API checks the origin of requests that change data. Stop the launcher with **Ctrl+C**.

> The default local setup needs no `server/.env` file. It stores database files under `server/.mongo` and generates a new session secret at startup. Accounts and jobs persist across restarts. Sign in again after restarting. Local MongoDB runs on loopback without authentication, so use a trusted development computer and test data.

### 4. Try the sample workflow

1. Create a test account with a unique password of 12–128 characters.
2. Open **Profile**, enter `Python, SQL, React, Git`, and save.
3. Find **Backend Engineer** on the dashboard. Verify that the score is **75%** and Docker appears under missing skills.
4. Add a private job with the requirements `Python, SQL`. Its coverage should be **100%**.
5. Change its stage to **Applied**, filter to **My jobs**, and search for `Applied`.
6. Sign out and visit `/dashboard`. The application should redirect you to sign-in.

<details>
<summary>Develop with Vite hot reload</summary>

Stop the combined launcher first. Open three PowerShell terminals at the repository root.

**Terminal 1 — Matching service**

```powershell
Set-Location ml-service
./.venv/Scripts/python.exe -m uvicorn main:app --reload --port 8000
```

**Terminal 2 — Express and MongoDB**

```powershell
$env:APP_ORIGIN = 'http://localhost:5173'
npm.cmd run dev --prefix server
```

**Terminal 3 — React client**

```powershell
npm.cmd run dev --prefix client
```

Open [http://localhost:5173](http://localhost:5173). Vite forwards requests under `/api` to Express on port 3000.

</details>

## Résumé processing and privacy

- Upload UTF-8 text or an unencrypted, text-based PDF. The file limit is 1,000,000 bytes and the PDF limit is five pages.
- Express forwards the file to FastAPI. The service scans the first 100,000 characters of extracted text against a predefined vocabulary.
- Review the suggestions before saving. A phrase such as “no experience with Docker” can still produce a Docker suggestion. Scanned documents require OCR outside the application.
- The application does not retain the uploaded file. Saving the profile stores the reviewed skill list in MongoDB.

## API reference

The browser uses the same-origin `/api` routes. Send JSON for account, profile, and job requests. The résumé endpoint accepts a raw file body. Requests that change data must include the configured `Origin`. Authenticated calls also require the session cookie.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check MongoDB connection status |
| POST | `/api/register` | Create an account with name, email, and password and start a session |
| POST | `/api/login` | Sign in with email and password |
| POST | `/api/logout` | Destroy the session and clear the cookie |
| GET | `/api/me` | Read the current profile |
| PUT | `/api/me` | Update name, skills, education, experience, interests, and preferences |
| POST | `/api/resume` | Extract suggestions from `text/plain` or `application/pdf` |
| GET | `/api/jobs` | Return ranked sample roles and the user’s private jobs |
| POST | `/api/jobs` | Save a private job |
| PUT | `/api/jobs/:id` | Update a job owned by the signed-in user |
| DELETE | `/api/jobs/:id` | Remove a job owned by the signed-in user |

**Example request body for `POST /api/jobs`**

```json
{
  "title": "Backend Engineer",
  "company": "Example Studio",
  "location": "Remote",
  "skills": ["Python", "SQL", "Docker", "Git"],
  "status": "Saved"
}
```

**Selected fields from a subsequent `GET /api/jobs` response** for the example profile above

```json
{
  "title": "Backend Engineer",
  "score": 75,
  "matched": ["Python", "SQL", "Git"],
  "missing": ["Docker"]
}
```

FastAPI exposes `GET /health`, `POST /match`, and `POST /extract` for internal use. Keep these routes private in a hosted environment.

## Authentication and access control

- Passwords are hashed using Node’s asynchronous scrypt with a random salt for each account.
- Express regenerates the session ID after authentication. Session records live in MongoDB. The browser receives an HTTP-only cookie with `SameSite=Lax` and a 24-hour lifetime.
- The production entry point enables secure cookies. The API checks request origins, validates input with Zod, and applies rate limits and Helmet headers.
- Job updates and deletions check both the job ID and the current account ID. Sample jobs are read-only.

## Testing

Run from the repository root after installing dependencies. Build the client before running the browser tests.

```powershell
npm.cmd run lint --prefix client
npm.cmd run build --prefix client
./ml-service/.venv/Scripts/python.exe -m unittest discover -s ml-service
./server/check.ps1
```

| Check | Coverage |
| --- | --- |
| Python unit tests | Duplicate skills, aliases, empty requirements, ranking ties, extraction, and rejected uploads |
| API integration | Authentication, invalid input, session invalidation, cross-origin rejection, job ownership, and scoring |
| Browser workflow | Registration, password confirmation, TXT import, profile saving, job edits, application tracking, deletion, and sign-in at mobile and desktop widths |

The Windows runner uses a separate FastAPI process on port 8019, temporary MongoDB instances, and headless Edge. Leave ports 3021 and 3022 free. The [GitHub Actions workflow](https://github.com/Preksha-shah01/ai-job-skill-matcher/blob/main/.github/workflows/checks.yml) runs checks on pushes and pull requests using Linux and Chromium.

Run dependency audits separately.

```powershell
npm.cmd audit --prefix client
npm.cmd audit --prefix server
```

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| A form returns 403 | Match the browser address to `APP_ORIGIN`. The default launcher uses `127.0.0.1:3000`, while Vite uses `localhost:5173`. |
| Matches return 503 | Check [FastAPI health](http://127.0.0.1:8000/health) and the configured `ML_URL`. |
| The first launch takes several minutes | Check the MongoDB download progress, network connection, and available disk space. |
| The résumé produces no suggestions | Check that the document contains selectable text and review the supported vocabulary in `ml-service/main.py`. |
| A browser test fails to start | Confirm that Edge is installed, the client has been built, and ports 8019, 3021, and 3022 are free. |

## Deployment notes

Public deployment is pending. The following configuration describes the production entry point.

| Variable | Purpose |
| --- | --- |
| `APP_ORIGIN` | Exact public HTTPS origin without a trailing slash |
| `MONGO_URI` | Authenticated MongoDB connection string including the database name |
| `SESSION_SECRET` | Stable secret generated from at least 32 random bytes |
| `ML_URL` | Private base URL of the FastAPI service |
| `PORT` | Express listening port, defaulting to 3000 |

Use `server/.env.example` as a reference and configure secrets through the hosting provider. Keep credentials and database files out of Git.

1. Install the frontend dependencies and build the client. Keep `client/dist` alongside the `server` directory in the project structure.
2. Install production API packages with `npm.cmd ci --omit=dev --prefix server`.
3. Install the Python requirements and run FastAPI on a private interface accessible to Express.
4. Run `npm.cmd start --prefix server` behind one trusted HTTPS reverse proxy that overwrites forwarded headers. Restrict direct public access to Node, MongoDB, and FastAPI.
5. Before processing real résumés, isolate PDF parsing with resource limits and establish monitoring, backup, retention, and deletion procedures.

## Roadmap

- **Account management** — Add password recovery and email verification.
- **Job discovery** — Explore external listings and employer-managed roles.
- **Matching quality** — Evaluate rankings against labelled examples before adding semantic similarity or experience-based weighting.
- **Accessibility** — Expand keyboard and screen-reader testing across the full workflow.
- **Operations** — Deploy the services, automate release checks, and verify database recovery.

## Author

[Preksha Shah](https://github.com/Preksha-shah01)
