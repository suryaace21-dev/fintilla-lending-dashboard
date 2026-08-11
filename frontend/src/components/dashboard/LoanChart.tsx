import { LoanStatus } from "@/types/loan";

interface LoanChartProps {
  counts: Record<LoanStatus, number>;
}

const barStyles: Record<LoanStatus, string> = {
  Approved: "bg-emerald-500",
  Pending: "bg-amber-500",
  Rejected: "bg-rose-500",
};

const order: LoanStatus[] = ["Approved", "Pending", "Rejected"];

export default function LoanChart({ counts }: LoanChartProps) {
  const total = order.reduce((sum, status) => sum + counts[status], 0) || 1;
  const max = Math.max(...order.map((status) => counts[status]), 1);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">Loan Statistics</h2>
        <span className="text-xs text-slate-400">By application status</span>
      </div>

      <div className="space-y-4">
        {order.map((status) => {
          const count = counts[status];
          const widthPct = Math.round((count / max) * 100);
          const sharePct = Math.round((count / total) * 100);

          return (
            <div key={status}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{status}</span>
                <span className="text-slate-500">
                  {count} <span className="text-slate-400">({sharePct}%)</span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${barStyles[status]}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
