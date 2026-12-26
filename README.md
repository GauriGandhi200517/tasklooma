<div align="center">
  <img src="public/logo.svg" alt="TaskLooma logo" width="84" />
  
  # TaskLooma 🧠
  ### Turn requests into results.
  
  **An AI-assisted operations workspace with real team accounts, a persistent database, human approvals and an activity trail.**

  [![Full stack](https://img.shields.io/badge/Full%20Stack-Frontend%20%2B%20API%20%2B%20Database-6265e8)](#architecture)
  [![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers%20%2F%20D1-F38020)](#deploy-on-cloudflare)
  [![Node](https://img.shields.io/badge/Node-22%2B-339933)](#run-locally-optional)
  [![Tests](https://img.shields.io/badge/API%20tests-13%20passing-16a34a)](#verification)

  [🌐 Open TaskLooma live](https://tasklooma.tasklooma.workers.dev/)

  💜 Created by **Gauri Gandhi** · v1.0
</div>

---

## ✨ What is TaskLooma?

Requests can get lost in email, chats and disconnected spreadsheets. TaskLooma gives a small team a single place to submit requests, review priorities, approve work, assign a teammate and see the history of decisions.

It is a working portfolio project with **a web frontend, authenticated server API, persistent relational database and a configurable AI integration** — not just a mock dashboard.

| Module | What it does |
|---|---|
| 📮 Request inbox | Create requests, filter by priority/status, and search your team's records |
| 🧠 AI triage | Suggest a category, priority, summary and rationale via Workers AI |
| ✅ Human reviews | Owners explicitly approve/decline, assign and save changes |
| 👥 Team access | One owner and invited members, separate workspace boundaries |
| 🗂 Work tracking | Members can progress assigned approved work; status rules enforced by API |
| 📊 Overview | Real request counts, urgent queue, status breakdown and recent work |
| ✨ AI assistant | Read-only answers from up to 15 recently updated records |
| 📝 Audit trail | Records the actor, timestamp and decision changes |
| 🎨 Six themes | Lilac Studio, Peach Sunrise, Mint Paper, Midnight, Rose Ink, Deep Forest |
| 📱 Responsive UI | Desktop and mobile layouts; original loop mark/logo |

## 🔁 Workflow

```mermaid
flowchart LR
    New["📮 Submit request"] --> Review["🔍 Owner review"]
    Review --> Suggest["✨ Optional AI suggestion"]
    Suggest --> Review
    Review --> Approve["✅ Human approval"]
    Review --> Decline["Decline"]
    Approve --> Assign["👥 Assign member"]
    Assign --> Progress["In progress"]
    Progress --> Complete["Completed"]
    Approve --> Complete
```

The AI does **not** approve or change anything. An owner must intentionally place its suggestion into the form, review the values, and save.

### 👩‍💻 Example

1. Create the workspace, and save your private access key in a password manager.
2. Submit a request: **Replace faulty router**. Choose a category and priority.
3. An owner gets an AI suggestion (when configured), then reviews and saves the classification.
4. Approve and assign to an invited member. They can mark the work in progress and completed.
5. Visit **Activity log** to see what changed. Ask the read-only assistant for a summary if desired.

## 🏗 Architecture

```mermaid
flowchart TD
    Browser["Responsive web frontend<br/>HTML, CSS, JavaScript"]
    Browser -->|"Same-origin JSON /api<br/>HttpOnly session cookie"| Worker["Cloudflare Worker<br/>validation, authentication, RBAC"]
    Worker -->|"Parameter-bound SQL"| D1["Cloudflare D1<br/>SQLite-compatible persistent DB"]
    Worker -->|"Explicit AI request only"| AI["Cloudflare Workers AI<br/>Gemma 4 26B"]
    AI -->|"Validated suggestions / read-only answers"| Worker
    D1 -->|"Scoped workspace data"| Worker
    Worker --> Browser
```

| Layer | Technology | Why |
|---|---|---|
| Frontend | Semantic HTML, CSS variables, vanilla ES modules | Lightweight, responsive and dependency-free |
| Server | Cloudflare Workers JavaScript runtime | Same-origin API, static assets and server-side guardrails |
| Database | Cloudflare D1 | Persistent SQLite-compatible relational data |
| AI | Workers AI `@cf/google/gemma-4-26b-a4b-it` | Text model accessed server-side; no frontend API key |
| Auth | Web Crypto random tokens + SHA-256 hashes + HttpOnly cookie | High-entropy per-user access key and session |
| Local development | Node.js native SQLite and HTTP | Same Worker API, no account or external service required |
| Verification | Node test runner | Reproducible auth, tenancy, transitions and integration checks |

### 📂 Project structure

```text
tasklooma/
├── public/                 # HTML UI, CSS themes, JS views, original logo, headers
├── src/worker.js           # Real authenticated HTTP API and AI binding calls
├── migrations/0001_init.sql # Database schema & indexes
├── scripts/local.mjs       # Local HTTP server
├── scripts/local-db.mjs    # Native SQLite D1-compatible adapter (local only)
├── test/api.test.mjs       # Automated tests
├── wrangler.toml           # Workers, D1 and AI deployment configuration
├── package.json
└── README.md
```

## 🔐 Security & privacy

- Each workspace has its own data scope. Queries and mutations check the authenticated workspace; an unrelated workspace cannot access or assign its data.
- Every account gets an independently generated random 256-bit access key (not a shared default password). Access keys, invite codes, and session tokens are hashed at rest.
- Session cookies are HTTP-only, SameSite Strict, time-limited (7 days), and Secure on HTTPS. Logout invalidates that session server-side. JSON mutations require the same Origin.
- Members can read their team workspace and submit requests. Owners manage invitations and approvals; an assigned member can progress approved work only.
- Database queries are parameterized, input is validated, and frontend user/model text is escaped. Requests and AI use per-user limits plus additional workspace/global daily AI quotas.
- Invitation codes are single-use and expire after seven days. Each workspace currently allows 20 members and 200 requests.
- **AI privacy:** “Get suggestion” sends the chosen title/description to Cloudflare Workers AI; “Ask assistant” sends your question and up to 15 current team records (with shortened descriptions). Use only approved non-sensitive data. AI may be inaccurate; review records before acting.
- This is a portfolio MVP, not an independently security-audited enterprise product. Access keys are shown once: losing the key can mean losing access; recovery, key rotation, member removal and self-service data deletion are not implemented. Host operators must manage abuse, retention and lifecycle separately. Do not store private, regulated or sensitive production data here.

## 🚀 Deploy on Cloudflare

The frontend and the backend are intended to be deployed together as **one Cloudflare Worker** with static assets, a D1 database, and a Workers AI binding. GitHub Pages alone cannot run the Worker or persist workspace records. Deployment requires an authorized Cloudflare account; this repository contains no account credentials or live database secrets.

1. Install Node.js 22.13+ and open this project in your terminal.
2. Install Wrangler:
   ```sh
   npm install
   ```
3. Sign in using the account owner's authorization:
   ```sh
   npx wrangler login
   ```
4. Check the Cloudflare account is on **Workers Free**. Do not upgrade to a paid plan to deploy this MVP.
5. Create a D1 database:
   ```sh
   npx wrangler d1 create tasklooma-db
   ```
6. Replace the placeholder `database_id` in `wrangler.toml` with the returned D1 database ID. The configured `DB` and `AI` bindings must remain.
7. Apply the migration and publish:
   ```sh
   npx wrangler d1 migrations apply tasklooma-db --remote
   npx wrangler deploy
   ```
8. Open the returned `workers.dev` deployment URL. Create a fresh owner account, submit a benign synthetic request, invoke AI manually, review the output and verify cross-workspace access is denied. **Never commit tokens or an access key.**

### 🆓 Free-tier planning

Cloudflare's documented Free allowances at the time of this build include 100,000 Worker requests/day, 10ms Worker CPU per invocation, D1 5M rows read/day and 100K rows written/day with 500 MB maximum per database, and Workers AI 10,000 neurons/day (account-wide, **not** 10,000 AI calls).

The application further limits AI actions to 30 per workspace/day, 100 across this deployment/day, and per-user hourly limits. These are application safeguards, not a provider billing guarantee. Free usage can be exhausted; then requests/inference may fail. Other free apps on the same account share provider limits. Confirm limits, model availability and plan in the owner's dashboard; paid usage, purchases or add-ons are outside this project.

- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Workers platform limits](https://developers.cloudflare.com/workers/platform/limits/)
- [D1 pricing and limits](https://developers.cloudflare.com/d1/platform/pricing/)
- [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [Workers AI setup](https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/)

## 🛠 Run locally (optional)

Local development requires Node.js 22.13+ (native SQLite support), but **does not** need npm dependencies or a provider account:

```sh
npm start
```

Use the local address printed by the server. The database is created at `.local/tasklooma.sqlite` and survives restarts. The local server deliberately has no real AI binding; attempting AI results in a friendly unavailable message. All real authenticated workflow, request, role, invite and audit features work locally.

For an ephemeral local database use `DB_PATH=:memory:`; override `PORT` if necessary. These are developer settings, not a public share link.

## 🧪 Verification

```sh
npm test
```

The 13 automated Node/SQLite tests cover registration and token storage, login/logout, same-origin requests, one-use invite and concurrent redemption, tenant isolation, owner/member permissions, request transitions, audit events, field validation, AI unavailable behavior, stubbed AI scope and non-mutation, malformed model output, provider failures and rate limits.

Independent local browser QA (Chromium/Playwright) passed 16 checks including registration, six themes, input escaping, filters, AI-unavailable display, invitation, owner approval, member completion, live metrics, audit, sign out/in and a 390px mobile layout. Wrangler 4.177.0 successfully completed a deployment dry-run and applied the migration to a local D1 instance. A separate local Miniflare/workerd test against the D1 binding passed registration, request creation, owner approval + assignment, completion and audit persistence.

**AI test distinction:** tests validate the adapter's contract using explicit stubs; they do not claim a live model response. Cloudflare confirmed deployment with D1, AI and static asset bindings, and the database migration applied successfully. **Production verified on 26 December 2026:** the unauthenticated public landing page and authenticated workspace creation worked. A synthetic WiFi outage request persisted in D1; live Gemma 4 26B classified it as IT / High, the owner reviewed and approved it, and the read-only assistant correctly reported the saved High / Approved status. The audit trail recorded the decision; QA signed out and the synthetic workspace was removed. These checks demonstrate actual cloud inference and persistence, not a simulated response. Model output may vary.

## 🧭 Next steps

- Add owner-controlled member deactivation, access key rotation and account/workspace deletion.
- Add retention/export policies, a richer SLA dashboard, configurable categories and notifications with human approval.
- Expand live inference quality, latency, quota and security tests beyond the verified synthetic workflow.
- Introduce webhooks only with explicit authorization and signed events.

## 💜 About the creator

**Gauri Gandhi** · AI/ML and Full-Stack AI Development  
This original project demonstrates API design, database modelling, role-based access, applied generative AI, secure-by-design workflow boundaries and a polished responsive interface.

> AI suggests. People decide. Work moves forward.
