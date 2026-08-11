export type CustomerStatus = "Active" | "Pending" | "Inactive";

export interface Customer {
  name: string;
  loanCount: number;
  totalAmount: number;
  status: CustomerStatus;
}
