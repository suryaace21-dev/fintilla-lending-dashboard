import { LoanStatus } from "@/types/loan";
import { LoanStatistics } from "@/types/dashboard";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(isoDate));
}

/**
 * Adapts the API's lowercase-keyed statistics into the
 * Record<LoanStatus, number> shape LoanChart expects, so LoanChart itself
 * doesn't need to know anything about the API response format.
 */
export function toStatusRecord(stats: LoanStatistics): Record<LoanStatus, number> {
  return {
    Approved: stats.approved,
    Pending: stats.pending,
    Rejected: stats.rejected,
  };
}
