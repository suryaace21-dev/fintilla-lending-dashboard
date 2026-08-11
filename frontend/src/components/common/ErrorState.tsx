interface ErrorStateProps {
  message?: string;
}

/**
 * Friendly, non-technical error placeholder shown when an API request
 * fails (e.g. the backend is unreachable). Never renders raw error
 * details/stack traces - callers pass a clean message string.
 */
export default function ErrorState({ message = "Something went wrong. Please try again." }: ErrorStateProps) {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-10 text-center shadow-sm">
      <p className="text-sm font-medium text-rose-700">Unable to load data</p>
      <p className="mt-1 text-sm text-rose-600">{message}</p>
    </div>
  );
}
