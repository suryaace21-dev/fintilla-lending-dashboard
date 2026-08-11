/**
 * Typed client for the Fintilla FastAPI backend.
 *
 * This file is the only place that knows about the API's raw JSON shape
 * (snake_case field names, lowercase status strings, etc. - the "Api*"
 * types below). Every exported function maps that raw shape onto the
 * same app-facing types the UI already uses (Loan, Customer, ...), so
 * components never have to deal with the wire format directly.
 */

import { Loan, LoanStatus, LoanType, PaginatedLoans } from "@/types/loan";
import { Customer, CustomerStatus } from "@/types/customer";
import { DashboardSummary, LoanStatistics } from "@/types/dashboard";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

// ---------------------------------------------------------------------
// Raw response shapes, matching the FastAPI schemas exactly.
// ---------------------------------------------------------------------

interface ApiLoan {
  id: number;
  loan_id: string;
  customer_name: string;
  loan_type: string;
  amount: number;
  interest_rate: number;
  status: "approved" | "pending" | "rejected";
  application_date: string;
}

interface ApiPaginatedLoans {
  items: ApiLoan[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface ApiDashboardSummary {
  total_loans: number;
  active_loans: number;
  pending_loans: number;
  total_disbursed: number;
}

interface ApiLoanStatistics {
  approved: number;
  pending: number;
  rejected: number;
}

interface ApiCustomer {
  customer_name: string;
  loans: number;
  total_amount: number;
  status: "active" | "pending" | "inactive";
}

// ---------------------------------------------------------------------
// Fetch helper
// ---------------------------------------------------------------------

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new ApiError(
      `Unable to reach the Fintilla API at ${API_BASE_URL}. Please make sure the backend server is running.`
    );
  }

  if (!response.ok) {
    // Prefer the backend's own "detail" message (e.g. "loan_id already
    // exists") when present, falling back to a generic message otherwise -
    // never surface raw response bodies/stack traces to the UI.
    let detail: string | undefined;
    try {
      const body: unknown = await response.json();
      if (body && typeof body === "object" && typeof (body as { detail?: unknown }).detail === "string") {
        detail = (body as { detail: string }).detail;
      }
    } catch {
      // Response body wasn't JSON (or was empty) - ignore and use the fallback.
    }

    throw new ApiError(detail ?? `The Fintilla API returned an error (status ${response.status}).`);
  }

  return (await response.json()) as T;
}

// ---------------------------------------------------------------------
// Mappers: Api* (wire format) -> app-facing types
// ---------------------------------------------------------------------

const STATUS_FROM_API: Record<ApiLoan["status"], LoanStatus> = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
};

const STATUS_TO_API: Record<LoanStatus, ApiLoan["status"]> = {
  Approved: "approved",
  Pending: "pending",
  Rejected: "rejected",
};

const CUSTOMER_STATUS_FROM_API: Record<ApiCustomer["status"], CustomerStatus> = {
  active: "Active",
  pending: "Pending",
  inactive: "Inactive",
};

function mapLoan(apiLoan: ApiLoan): Loan {
  return {
    id: apiLoan.loan_id,
    customerName: apiLoan.customer_name,
    loanType: apiLoan.loan_type as LoanType,
    amount: apiLoan.amount,
    interestRate: apiLoan.interest_rate,
    status: STATUS_FROM_API[apiLoan.status],
    applicationDate: apiLoan.application_date,
  };
}

type ApiLoanCreatePayload = Omit<ApiLoan, "id">;

function mapLoanToApiPayload(loan: Loan): ApiLoanCreatePayload {
  return {
    loan_id: loan.id,
    customer_name: loan.customerName,
    loan_type: loan.loanType,
    amount: loan.amount,
    interest_rate: loan.interestRate,
    status: STATUS_TO_API[loan.status],
    application_date: loan.applicationDate,
  };
}

// ---------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------

export interface GetLoansParams {
  search?: string;
  status?: LoanStatus | "All";
  page?: number;
  limit?: number;
}

export async function getLoans(params: GetLoansParams = {}): Promise<PaginatedLoans> {
  const query = new URLSearchParams();

  if (params.search) query.set("search", params.search);
  if (params.status && params.status !== "All") query.set("status", params.status.toLowerCase());
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const queryString = query.toString();
  const data = await request<ApiPaginatedLoans>(`/api/loans${queryString ? `?${queryString}` : ""}`);

  return {
    items: data.items.map(mapLoan),
    total: data.total,
    page: data.page,
    limit: data.limit,
    pages: data.pages,
  };
}

export async function createLoan(data: Loan): Promise<Loan> {
  const created = await request<ApiLoan>("/api/loans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(mapLoanToApiPayload(data)),
  });

  return mapLoan(created);
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const data = await request<ApiDashboardSummary>("/api/dashboard/summary");

  return {
    totalLoans: data.total_loans,
    activeLoans: data.active_loans,
    pendingLoans: data.pending_loans,
    totalDisbursed: data.total_disbursed,
  };
}

export async function getLoanStatistics(): Promise<LoanStatistics> {
  const data = await request<ApiLoanStatistics>("/api/loans/statistics");

  return {
    approved: data.approved,
    pending: data.pending,
    rejected: data.rejected,
  };
}

export async function getCustomers(): Promise<Customer[]> {
  const data = await request<ApiCustomer[]>("/api/customers");

  return data.map((customer) => ({
    name: customer.customer_name,
    loanCount: customer.loans,
    totalAmount: customer.total_amount,
    status: CUSTOMER_STATUS_FROM_API[customer.status],
  }));
}
