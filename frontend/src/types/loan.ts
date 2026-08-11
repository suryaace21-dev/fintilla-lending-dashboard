export type LoanStatus = "Approved" | "Pending" | "Rejected";

export type LoanType =
  | "Personal Loan"
  | "Home Loan"
  | "Auto Loan"
  | "Business Loan"
  | "Education Loan";

export interface Loan {
  id: string;
  customerName: string;
  loanType: LoanType;
  amount: number;
  interestRate: number;
  status: LoanStatus;
  applicationDate: string; // ISO date string (YYYY-MM-DD)
}

export interface PaginatedLoans {
  items: Loan[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
