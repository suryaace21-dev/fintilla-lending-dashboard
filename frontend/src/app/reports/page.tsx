"use client";

import { useEffect, useState } from "react";
import { getDashboardSummary, getLoanStatistics } from "@/lib/api";
import { formatCurrency, toStatusRecord } from "@/lib/loan-utils";
import { DashboardSummary, LoanStatistics } from "@/types/dashboard";
import StatCard from "@/components/dashboard/StatCard";
import LoanChart from "@/components/dashboard/LoanChart";
import LoadingState from "@/components/common/LoadingState";
import ErrorState from "@/components/common/ErrorState";
import { DocumentIcon, CheckCircleIcon, ClockIcon, XCircleIcon, BanknotesIcon } from "@/components/icons";

export default function ReportsPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [statistics, setStatistics] = useState<LoanStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Intentional manual fetch (no data-fetching library per project
    // constraints); reset loading/error at the start of every fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    // Reuses the same dashboard endpoints - no separate reports endpoint needed.
    Promise.all([getDashboardSummary(), getLoanStatistics()])
      .then(([summaryResult, statisticsResult]) => {
        if (cancelled) return;
        setSummary(summaryResult);
        setStatistics(statisticsResult);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load reports.");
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
        <h2 className="text-lg font-semibold text-slate-900">Reports</h2>
        <p className="text-sm text-slate-500">Portfolio-wide application and disbursement metrics.</p>
      </div>

      {loading ? (
        <LoadingState label="Loading reports..." />
      ) : error || !summary || !statistics ? (
        <ErrorState message={error ?? "Report data is unavailable."} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Applications"
              value={summary.totalLoans.toString()}
              hint="All loan applications"
              icon={<DocumentIcon />}
              accent="blue"
            />
            <StatCard
              label="Approved Applications"
              value={statistics.approved.toString()}
              hint="Approved by underwriting"
              icon={<CheckCircleIcon />}
              accent="emerald"
            />
            <StatCard
              label="Pending Applications"
              value={statistics.pending.toString()}
              hint="Awaiting decision"
              icon={<ClockIcon />}
              accent="amber"
            />
            <StatCard
              label="Rejected Applications"
              value={statistics.rejected.toString()}
              hint="Declined applications"
              icon={<XCircleIcon />}
              accent="rose"
            />
          </div>

          <div className="grid grid-cols-1 sm:max-w-xs">
            <StatCard
              label="Total Disbursed"
              value={formatCurrency(summary.totalDisbursed)}
              hint="Across all approved loans"
              icon={<BanknotesIcon />}
              accent="violet"
            />
          </div>

          <LoanChart counts={toStatusRecord(statistics)} />
        </>
      )}
    </div>
  );
}
