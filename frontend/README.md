# Fintilla Lending Dashboard — Frontend

## Overview

This is the Next.js frontend for the **Fintilla Lending Dashboard** technical
assessment. It is a responsive lending dashboard that consumes the
companion FastAPI backend (see [`../backend`](../backend)) over a REST API.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router)
- TypeScript
- Tailwind CSS

## Features

- Responsive lending dashboard layout (sidebar, header, main content)
- Dashboard summary cards (total, active, pending loans; total disbursed)
- Loan statistics chart (approved / pending / rejected)
- Recent loans table, sourced live from the API
- Loan search (debounced, by loan ID or customer name)
- Loan status filtering (All / Approved / Pending / Rejected)
- Pagination on the loan list
- Customers page (customer summary derived from loan data)
- Reports page (portfolio-wide metrics)
- Settings page (profile and preference UI)
- Create Loan modal, backed by `POST /api/loans`
- Loading and friendly error states for every API-backed view
- Full integration with the FastAPI REST API (no mock data)

## Project Structure

```
src/
├── app/          # App Router routes (dashboard, loans, customers, reports, settings)
├── components/   # Reusable UI, grouped by area (layout, dashboard, customers, loans, common)
├── lib/          # API client (lib/api.ts) and formatting/helper utilities
└── types/        # Shared TypeScript types (Loan, Customer, DashboardSummary, ...)
```

- **`src/app`** — one folder per route; each `page.tsx` composes components and fetches data via `src/lib/api.ts`.
- **`src/components`** — presentational and stateful UI components (e.g. `LoanTable`, `LoanExplorer`, `CreateLoanModal`, `StatCard`), organized by the page/area that owns them.
- **`src/lib`** — `api.ts` is the single place that knows the backend's JSON shape; `loan-utils.ts` and `navigation.ts` hold small formatting/shared helpers.
- **`src/types`** — the app-facing TypeScript types used throughout the UI.

## Setup

**Requirements:**
- Node.js
- npm

**Install and run:**

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The FastAPI backend (see [`../backend/README.md`](../backend/README.md)) should be running at `http://localhost:8000` for the dashboard to load real data.

## API Configuration

The frontend talks to the FastAPI backend through a single environment variable:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

This is configured in a local `.env.local` file (already present for local
development) and is read by `src/lib/api.ts`. **`.env.local` is not
committed to source control.**

## Build and Lint

```bash
npm run lint
npm run build
```

Both currently complete successfully with no errors or warnings.
