import { Customer } from "@/types/customer";
import { formatCurrency } from "@/lib/loan-utils";
import StatusBadge from "@/components/dashboard/StatusBadge";

interface CustomerTableProps {
  customers: Customer[];
}

export default function CustomerTable({ customers }: CustomerTableProps) {
  if (customers.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-slate-500">No customers to show.</p>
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
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Loans</th>
              <th className="px-5 py-3 font-medium">Total Amount</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((customer) => (
              <tr key={customer.name} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-5 py-3 font-medium text-slate-900">{customer.name}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">{customer.loanCount}</td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-700">{formatCurrency(customer.totalAmount)}</td>
                <td className="whitespace-nowrap px-5 py-3">
                  <StatusBadge status={customer.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="divide-y divide-slate-100 md:hidden">
        {customers.map((customer) => (
          <div key={customer.name} className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">{customer.name}</span>
              <StatusBadge status={customer.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
              <span>{customer.loanCount} loan{customer.loanCount === 1 ? "" : "s"}</span>
              <span className="text-right">{formatCurrency(customer.totalAmount)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
