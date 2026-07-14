# Karma Score – HR Reliability Tool

🌐 Live Demo: https://karma-score.netlify.app/

A full-stack HR reliability management system. Employees receive a weighted
"Karma Score" based on manager reviews, peer reviews, attendance, and tenure.
HR can track top/low performers and resolve disputes over unfair reviews.

**Tech stack:** React + React Router + Axios + Tailwind CSS (frontend) ·
Node.js + Express (backend) · MySQL (database) · JWT + bcrypt (auth)

This has been built and tested end-to-end (registration, login, role-based
access, review submission, live score recalculation) — you're getting a
working app, not just scaffolding.

---

## Folder Structure

```
karma-score-project/
├── karma-score-backend/     ← Node/Express REST API
│   ├── src/
│   │   ├── config/          → MySQL connection pool
│   │   ├── models/          → raw SQL queries
│   │   ├── services/        → business logic (incl. the scoring algorithm)
│   │   ├── controllers/     → request/response handling
│   │   ├── routes/          → URL → controller mapping
│   │   └── middleware/      → JWT auth, validation, rate limiting, errors
│   ├── sql/
│   │   ├── schema.sql       → all CREATE TABLE statements
│   │   └── seed.js          → creates one HR admin account
│   ├── server.js
│   └── .env.example
│
└── karma-score-frontend/     ← React (Vite) SPA
    ├── src/
    │   ├── api/              → configured Axios instance
    │   ├── context/          → AuthContext (login/logout/register)
    │   ├── components/       → Navbar, ProtectedRoute, ScoreHistoryChart
    │   └── pages/             → Login, Register, Dashboard, Employees,
    │                            Reviews, Karma Score, HR Dashboard,
    │                            Disputes, Admin
    └── .env.example
```

---

## Prerequisites

- **Node.js** v18+ and npm
- **MySQL** (or MariaDB) running locally, or a hosted instance
- A terminal / code editor

---

## Step 1 — Database Setup

1. Make sure MySQL is running.
2. Load the schema:

```bash
mysql -u root -p < karma-score-backend/sql/schema.sql
```

This creates the `karma_score_db` database and all 7 tables.

---

## Step 2 — Backend Setup

```bash
cd karma-score-backend
npm install
cp .env.example .env
```

Edit `.env` and set your real MySQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=karma_score_db
JWT_SECRET=make_this_a_long_random_string
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

**Generate a strong JWT_SECRET** (don't leave the placeholder):
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Create your first login-able account (an HR admin), so you're not locked out
of the app with an empty database:

```bash
npm run seed
```

This prints:
```
HR admin created:
  email: hr@karmascore.com
  password: HrAdmin@123
```

**Change this password after your first login in a real deployment.**

Start the backend:
```bash
npm run dev
```

Verify it's running:
```bash
curl http://localhost:5000/api/health
# → {"status":"ok","message":"Karma Score API is running"}
```

---

## Step 3 — Frontend Setup

Open a **new terminal** (keep the backend running):

```bash
cd karma-score-frontend
npm install
cp .env.example .env
```

`.env` should point at your running backend:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm run dev
```

Visit **http://localhost:5173** in your browser.

---

## Step 4 — Try It Out

1. Log in with the seeded HR account (`hr@karmascore.com` / `HrAdmin@123`).
2. Go to **Admin** → create a Manager and an Employee.
3. Log out, log in as the Manager.
4. Go to **Employees** → open the Employee → **Submit a Review** (type: manager, rating 4.5).
5. Log in as the Employee → **My Score** → you'll see the Karma Score already reflects the new review, plus a score history chart.
6. As the Employee, go to **Disputes** and raise a dispute against a review (you'll need the review ID, visible on the employee's profile page).
7. Log back in as HR → **Disputes** → approve or reject it.

---

## How the Karma Score Is Calculated

```
final_score = (manager_avg / 5 × 100) × 0.50
            + (peer_avg    / 5 × 100) × 0.20
            + attendance_percentage    × 0.15
            + min(experience/10, 1)×100 × 0.10
            + (verified_reviews / total_reviews × 100) × 0.05
```

Every time a review is added, edited, deleted, verified, or a dispute is
approved (which deletes the disputed review), the score is recalculated
automatically and a snapshot is saved to `karma_score_history` for the score
chart. This logic lives in `src/services/karmaScoreService.js` on the backend.

---

## Deployment (when you're ready)

- **Frontend → Vercel**: `vercel deploy` from `karma-score-frontend/`, set `VITE_API_URL` as an environment variable in the Vercel dashboard pointing at your deployed backend URL.
- **Backend → Render/Railway**: deploy `karma-score-backend/` as a Node web service, set all the `.env` variables in their dashboard (never commit real secrets).
- **Database → PlanetScale / Railway MySQL / any managed MySQL**: run `schema.sql` against it, then point `DB_HOST`/`DB_USER`/etc. at it from the backend's environment variables.

---

## What's Implemented

✅ JWT auth with bcrypt password hashing, role-based authorization (employee/manager/hr)
✅ Full CRUD for employees (HR-only creation/deletion)
✅ Review submission (peer/manager), edit, delete, HR verification
✅ Automatic weighted Karma Score calculation + history tracking
✅ Dispute workflow (raise → HR resolve → auto score recalculation)
✅ Dashboards: personal score breakdown + history chart, HR org-wide leaderboard, admin employee management
✅ Security: helmet, CORS, rate limiting, input validation, parameterized queries, SQL-level constraints

## Known Simplifications (good "future improvements" talking points for interviews)

- No password-reset email flow wired up yet (table exists in schema, endpoints not built)
- No automated test suite (Postman/manual testing only, per your original Phase 10 plan)
- Single-tenant (one organization) — no multi-company support
- JWT logout is client-side only (no server-side token blocklist)
