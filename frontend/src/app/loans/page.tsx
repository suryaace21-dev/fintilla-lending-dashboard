"use client";

import { useEffect, useState } from "react";
import LoanExplorer from "@/components/dashboard/LoanExplorer";
import CreateLoanModal from "@/components/loans/CreateLoanModal";

export default function LoansPage() {
  const [isModalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Auto-dismiss the success banner after a few seconds.
  useEffect(() => {
    if (!successMessage) return;
    const timeout = setTimeout(() => setSuccessMessage(null), 4000);
    return () => clearTimeout(timeout);
  }, [successMessage]);

  function handleCreated(loanId: string) {
    setModalOpen(false);
    setRefreshKey((key) => key + 1); // triggers LoanExplorer to re-fetch, no page reload
    setSuccessMessage(`Loan ${loanId} was created successfully.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Loans</h2>
          <p className="text-sm text-slate-500">Every loan application on file, searchable and filterable.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add Loan
        </button>
      </div>

      {successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      <LoanExplorer title="All Loans" refreshKey={refreshKey} />

      {isModalOpen && <CreateLoanModal onClose={() => setModalOpen(false)} onCreated={handleCreated} />}
    </div>
  );
}
