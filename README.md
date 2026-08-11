# Fintilla Lending Dashboard

## Overview

Fintilla Lending Dashboard is a responsive lending dashboard built for a
technical assessment. It pairs a **Next.js (App Router)** frontend with a
**Python FastAPI** backend, backed by a SQLite database, to demonstrate a
clean, full-stack REST integration for tracking loan applications.

## Features

- Responsive dashboard
- Dashboard summary cards
- Loan statistics
- Recent loans
- Loan search
- Loan status filtering
- Pagination
- Customers page
- Reports page
- Settings page
- Create Loan modal
- REST API integration
- Loading and error states

## Technology Stack

### Frontend
- Next.js
- App Router
- TypeScript
- Tailwind CSS

### Backend
- Python
- FastAPI
- Pydantic
- SQLAlchemy
- SQLite
- Uvicorn

### Testing
- pytest

## Architecture

```
Browser
   ↓
Next.js Frontend
   ↓
REST API
   ↓
FastAPI Backend
   ↓
SQLAlchemy
   ↓
SQLite Database
```

The frontend never talks to the database directly - it communicates
exclusively with the FastAPI backend through REST API calls, and the
backend uses SQLAlchemy to read from and write to the SQLite database.

## Project Structure

```
fintilla-lending-dashboard/
├── frontend/
├── backend/
├── .gitignore
└── README.md
```

`frontend/` and `backend/` each contain their own `README.md` with
detailed setup, configuration, and API documentation specific to that
part of the project.

## Getting Started

### Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

```bash
# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

Install dependencies and start the server:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`, with interactive Swagger docs at
`http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:3000` and expects the backend to be
running at `http://localhost:8000` (configured via `NEXT_PUBLIC_API_URL`
in `frontend/.env.local`).

For full details - environment variables, all REST endpoints, running
tests, and build/lint commands - see [`frontend/README.md`](frontend/README.md)
and [`backend/README.md`](backend/README.md).
