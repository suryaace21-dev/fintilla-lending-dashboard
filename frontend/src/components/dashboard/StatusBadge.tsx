import { LoanStatus } from "@/types/loan";
import { CustomerStatus } from "@/types/customer";

type BadgeStatus = LoanStatus | CustomerStatus;

const statusStyles: Record<BadgeStatus, string> = {
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
  Inactive: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export default function StatusBadge({ status }: { status: BadgeStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
