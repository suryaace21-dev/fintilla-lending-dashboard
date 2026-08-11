"use client";

import { useEffect, useState } from "react";
import { Loan } from "@/types/loan";
import { getLoans } from "@/lib/api";
import LoanTable from "./LoanTable";
import SearchBar from "./SearchBar";
import StatusFilter, { StatusFilterValue } from "./StatusFilter";
import LoadingState from "@/components/common/LoadingState";
import ErrorState from "@/components/common/ErrorState";

interface LoanExplorerProps {
  title: string;
  pageSize?: number;
  /**
   * Bump this (e.g. a counter) to force a re-fetch of the current page -
   * used by the Loans page to refresh the list after a new loan is created,
   * without reloading the browser. Purely a refetch trigger; it adds no UI.
   */
  refreshKey?: number;
}

const SEARCH_DEBOUNCE_MS = 300;

/**
 * Search + status filter + table + pagination, combined. Used by both the
 * Dashboard ("Recent Loans") and the Loans page ("All Loans") so the
 * data-fetching logic and markup only live in one place. Fetches from
 * GET /api/loans, re-fetching whenever the search, filter or page changes.
 */
export default function LoanExplorer({ title, pageSize = 10, refreshKey = 0 }: LoanExplorerProps) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<StatusFilterValue>("All");
  const [page, setPage] = useState(1);

  const [loans, setLoans] = useState<Loan[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce the search box so we don't hit the API on every keystroke.
  useEffect(() => {
    const handle = setTimeout(() => setDebouncedSearch(searchInput.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [searchInput]);

  // A new search or status filter should always start back at page 1.
  // Adjusted during render (React's recommended pattern for resetting
  // state when a dependency changes) instead of in an effect.
  const filterKey = `${debouncedSearch}|${status}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  useEffect(() => {
    let cancelled = false;
    // Intentional manual fetch (no data-fetching library per project
    // constraints); reset loading/error at the start of every fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    getLoans({ search: debouncedSearch || undefined, status, page, limit: pageSize })
      .then((result) => {
        if (cancelled) return;
        setLoans(result.items);
        setTotal(result.total);
        setPages(result.pages || 1);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoans([]);
        setError(err instanceof Error ? err.message : "Unable to load loans.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, status, page, pageSize, refreshKey]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar value={searchInput} onChange={setSearchInput} />
          <StatusFilter value={status} onChange={setStatus} />
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading loans..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <LoanTable loans={loans} />
      )}

      {!loading && !error && total > 0 && (
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>
            Page {page} of {pages} &middot; {total} loan{total === 1 ? "" : "s"}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(pages, current + 1))}
              disabled={page >= pages}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
