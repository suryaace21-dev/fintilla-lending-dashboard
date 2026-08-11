export interface DashboardSummary {
  totalLoans: number;
  activeLoans: number;
  pendingLoans: number;
  totalDisbursed: number;
}

export interface LoanStatistics {
  approved: number;
  pending: number;
  rejected: number;
}
