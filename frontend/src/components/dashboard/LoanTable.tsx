import { Loan } from "@/types/loan";
import { formatCurrency, formatDate } from "@/lib/loan-utils";
import StatusBadge from "./StatusBadge";

interface LoanTableProps {
  loans: Loan[];
}

export default function LoanTable({ loans }: LoanTableProps) {
  if (loans.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-slate-500">No loans match your search or filter.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Desktop / tablet table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3 font-medium">Loan ID</th>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Loan Type</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              <th className="px-5 py-3 font-medium">Interest Rate</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Application Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loans.map((loan) => (
              <tr key={loan.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-5 py-3 font-medium text-slate-900">{loan.id}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">{loan.customerName}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">{loan.loanType}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">{formatCurrency(loan.amount)}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">{loan.interestRate}%</td>
                <td className="whitespace-nowrap px-5 py-3">
                  <StatusBadge status={loan.status} />
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-500">{formatDate(loan.applicationDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="divide-y divide-slate-100 md:hidden">
        {loans.map((loan) => (
          <div key={loan.id} className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">{loan.id}</span>
              <StatusBadge status={loan.status} />
            </div>
            <p className="text-sm font-medium text-slate-700">{loan.customerName}</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
              <span>{loan.loanType}</span>
              <span className="text-right">{formatDate(loan.applicationDate)}</span>
              <span>{formatCurrency(loan.amount)}</span>
              <span className="text-right">{loan.interestRate}% interest</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
