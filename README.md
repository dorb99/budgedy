# Budgedy — מעקב הוצאות משפחתי

A private Hebrew family expense tracker. One family password, choose the active member, log personal and shared expenses in shekels, and use AI to fill the form from Hebrew text.

## Stack

- **Backend**: FastAPI + MongoDB (Motor) + LangChain + OpenAI (`gpt-4o-mini`)
- **Frontend**: React + Vite + Tailwind CSS (RTL) + Recharts
- **Auth**: Family password → 24h sliding JWT (refreshed via `X-Refresh-Token` response header)
- **Database**: MongoDB (local for dev, Atlas later)

## Project layout

```
backend/   FastAPI app
frontend/  Vite + React app
.env       # not committed — copied from .env.example
docker-compose.yml  # optional MongoDB
```

## Setup

### 0. Configure environment

```powershell
copy .env.example .env
# edit .env: OPENAI_API_KEY, JWT_SECRET, ADMIN_PASSKEY
```

The backend reads `.env` from the project root (or from inside `backend/` if you prefer).

### 1. MongoDB

Either run a local install on `mongodb://localhost:27017`, or use Docker:

```powershell
docker compose up -d
```

### 2. Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API runs at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

### 3. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. The Vite dev server proxies `/api/*` → `http://localhost:8000`.

### 4. First-time bootstrap

1. Open `http://localhost:5173/create-family` (hidden admin route).
2. Enter the `ADMIN_PASSKEY` you set in `.env`.
3. Create a family with a name, password, and at least one member.
4. Go to `/login`, enter the family name and password, choose a member, start tracking expenses.

## How it works

- **Sliding session**: every authenticated request returns a fresh `X-Refresh-Token` header that the Axios interceptor swaps into `localStorage`. Inactive for 24h → expired.
- **Switch person**: the navbar dropdown calls `POST /auth/switch-person` and replaces the JWT in place — no logout.
- **AI extraction**: `POST /ai/expenses/extract` runs a LangChain `ChatOpenAI.with_structured_output(ExpenseExtraction)` chain. The frontend never calls OpenAI directly. The AI only fills the form; saving is always manual.
- **Recurring expenses**: when `is_recurring=true` is saved, the backend inserts one document per month from the chosen date through Dec 31 of that calendar year. All copies share a `recurring_group_id`. Edit/delete affects only the single doc (MVP scope).
- **Auto-add categories**: saving an expense with a new category automatically `$addToSet`s it to the family `shared_categories` or the person's `personal_categories`.
- **Hebrew RTL**: the entire UI is right-to-left with the Heebo Google Font and Tailwind logical properties.

## Environment variables

See [.env.example](.env.example) for the full list. Highlights:

- `OPENAI_API_KEY` — required for AI extraction
- `JWT_SECRET` — long random string, used to sign session tokens
- `ADMIN_PASSKEY` — used at `/create-family` to authenticate the admin
- `MONGO_URI` — default `mongodb://localhost:27017`
- `TIMEZONE` — default `Asia/Jerusalem`, used for "current month" boundaries

## Features (MVP)

- Family login (single password) + active-member selection
- 24-hour sliding JWT session
- Hebrew RTL UI with manual expense form
- AI-powered Hebrew text → form fields (LangChain + OpenAI structured output)
- Shared family wallet + per-member personal wallets
- Dynamic categories (auto-add new ones)
- Recurring monthly expenses through end of calendar year
- Dashboard with current month wallet summary + last 5 expenses paid by you
- Analysis page with filters, table, pie chart by category, column chart by person
- Family settings: members + shared categories + per-person personal categories
- Hidden `/create-family` admin route protected by a passkey

## API summary

```
POST   /auth/login                        → list of family members
POST   /auth/select-person                → JWT
POST   /auth/switch-person                → JWT (replaces person on JWT)
GET    /auth/me
POST   /auth/logout

POST   /admin/verify-passkey              → admin JWT (1h)
GET    /admin/families
POST   /admin/families
DELETE /admin/families/{id}

GET    /people
POST   /people
PUT    /people/{id}
DELETE /people/{id}
PUT    /people/{id}/personal-categories

GET    /family
PUT    /family/shared-categories

GET    /expenses?year=&month=&wallet_type=&person_id=&category=
POST   /expenses
PUT    /expenses/{id}
DELETE /expenses/{id}
GET    /expenses/recent?limit=5

POST   /ai/expenses/extract               { text } → structured fields

GET    /summary/dashboard
GET    /summary/analysis?year=&month=&wallet_type=&person_id=&category=
```

## Out of scope (MVP)

Personal user accounts, debt/split calculations, bank sync, receipt upload, Excel export, multi-currency, advanced recurring rules, role permissions, payment integration, mobile app.
