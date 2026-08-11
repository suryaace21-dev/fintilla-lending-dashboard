"use client";

import { useEffect, useState } from "react";
import { getDashboardSummary, getLoanStatistics } from "@/lib/api";
import { formatCurrency, toStatusRecord } from "@/lib/loan-utils";
import { DashboardSummary, LoanStatistics } from "@/types/dashboard";
import StatCard from "@/components/dashboard/StatCard";
import LoanChart from "@/components/dashboard/LoanChart";
import LoanExplorer from "@/components/dashboard/LoanExplorer";
import LoadingState from "@/components/common/LoadingState";
import ErrorState from "@/components/common/ErrorState";
import { DocumentIcon, CheckCircleIcon, ClockIcon, BanknotesIcon } from "@/components/icons";

export default function DashboardPage() {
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

    Promise.all([getDashboardSummary(), getLoanStatistics()])
      .then(([summaryResult, statisticsResult]) => {
        if (cancelled) return;
        setSummary(summaryResult);
        setStatistics(statisticsResult);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load the dashboard.");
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
      {loading ? (
        <LoadingState label="Loading dashboard..." />
      ) : error || !summary || !statistics ? (
        <ErrorState message={error ?? "Dashboard data is unavailable."} />
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Loans"
              value={summary.totalLoans.toString()}
              hint="All applications"
              icon={<DocumentIcon />}
              accent="blue"
            />
            <StatCard
              label="Active Loans"
              value={summary.activeLoans.toString()}
              hint="Currently approved"
              icon={<CheckCircleIcon />}
              accent="emerald"
            />
            <StatCard
              label="Pending Loans"
              value={summary.pendingLoans.toString()}
              hint="Awaiting decision"
              icon={<ClockIcon />}
              accent="amber"
            />
            <StatCard
              label="Total Disbursed"
              value={formatCurrency(summary.totalDisbursed)}
              hint="Across approved loans"
              icon={<BanknotesIcon />}
              accent="violet"
            />
          </div>

          {/* Loan statistics chart */}
          <LoanChart counts={toStatusRecord(statistics)} />
        </>
      )}

      {/* Recent loans (fetches and paginates independently) */}
      <LoanExplorer title="Recent Loans" />
    </div>
  );
}
