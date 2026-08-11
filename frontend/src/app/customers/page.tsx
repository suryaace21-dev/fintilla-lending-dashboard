"use client";

import { useEffect, useState } from "react";
import { getCustomers } from "@/lib/api";
import { Customer } from "@/types/customer";
import CustomerTable from "@/components/customers/CustomerTable";
import LoadingState from "@/components/common/LoadingState";
import ErrorState from "@/components/common/ErrorState";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Intentional manual fetch (no data-fetching library per project
    // constraints); reset loading/error at the start of every fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    getCustomers()
      .then((result) => {
        if (cancelled) return;
        setCustomers(result);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load customers.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Customers</h2>
        <p className="text-sm text-slate-500">
          Customer activity derived from current loan applications.
        </p>
      </div>

      {loading ? (
        <LoadingState label="Loading customers..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <CustomerTable customers={customers} />
      )}
    </div>
  );
}
