# Fintilla Lending Dashboard — Backend

A simple FastAPI + SQLite REST API that powers the Fintilla Lending
Dashboard Next.js frontend.

## Tech stack

- Python 3.13
- FastAPI
- Pydantic
- SQLAlchemy
- SQLite
- Uvicorn

## Project structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app, CORS, startup DB init
│   ├── database.py          # SQLAlchemy engine/session
│   ├── models/loan.py       # SQLAlchemy ORM model
│   ├── schemas/loan.py      # Pydantic request/response schemas
│   ├── api/loans.py         # All API routes
│   └── services/loan_service.py  # Business logic + sample data
├── tests/test_loans.py      # Pytest tests
├── requirements.txt
└── README.md
```

## 1. Create a virtual environment

From the `backend` folder:

```powershell
python -m venv venv
```

## 2. Activate it (Windows)

PowerShell:

```powershell
venv\Scripts\Activate.ps1
```

Command Prompt:

```cmd
venv\Scripts\activate.bat
```

## 3. Install dependencies

```powershell
pip install -r requirements.txt
```

## 4. Run the FastAPI server

```powershell
uvicorn app.main:app --reload
```

The API will be available at **http://localhost:8000**.

On first run, the SQLite database file (`fintilla.db`) and the `loans`
table are created automatically, and 12 sample loan records are
inserted. On subsequent restarts the existing data is left as-is (no
duplicate records).

Interactive Swagger docs: **http://localhost:8000/docs**
ReDoc: **http://localhost:8000/redoc**

## 5. API endpoints

All endpoints are prefixed with `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check — `{ "status": "ok" }` |
| GET | `/api/dashboard/summary` | Totals for the dashboard summary cards |
| GET | `/api/loans` | Paginated, searchable, filterable loan list |
| GET | `/api/loans/statistics` | Approved / pending / rejected counts |
| GET | `/api/customers` | Customer summary derived from loans |

### `GET /api/dashboard/summary`

```json
{
  "total_loans": 12,
  "active_loans": 5,
  "pending_loans": 4,
  "total_disbursed": 10450000.0
}
```

### `GET /api/loans`

Query parameters (all optional):

- `search` — matches against `loan_id` or `customer_name`
- `status` — one of `approved`, `pending`, `rejected`
- `page` — 1-indexed page number (default `1`)
- `limit` — items per page, 1–100 (default `10`)

Example:

```
GET /api/loans?search=Ravi
GET /api/loans?status=approved
GET /api/loans?page=1&limit=10
```

Response:

```json
{
  "items": [ /* loan objects */ ],
  "total": 12,
  "page": 1,
  "limit": 10,
  "pages": 2
}
```

An invalid `status`, or a `page`/`limit` that isn't a positive integer
(`limit` capped at 100), returns `400 Bad Request`.

### `GET /api/loans/statistics`

```json
{ "approved": 5, "pending": 4, "rejected": 3 }
```

### `GET /api/customers`

```json
[
  {
    "customer_name": "Rahul Deshmukh",
    "loans": 1,
    "total_amount": 6000000.0,
    "status": "active"
  }
]
```

`status` is derived from that customer's loans: `active` if at least
one loan is approved, `pending` if none are approved but at least one
is awaiting a decision, otherwise `inactive`.

### `GET /api/health`

```json
{ "status": "ok" }
```

## CORS

The API allows requests from `http://localhost:3000` (the Next.js dev
server) by default. Adjust `allow_origins` in `app/main.py` if the
frontend runs elsewhere.

## Running tests

```powershell
pytest
```

Tests run against an isolated in-memory SQLite database (seeded with
the same sample data) and do not touch `fintilla.db`.
