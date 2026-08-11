interface LoadingStateProps {
  label?: string;
}

/**
 * Simple, reusable placeholder for sections waiting on an API response.
 * Matches the existing card styling instead of introducing a new look.
 */
export default function LoadingState({ label = "Loading..." }: LoadingStateProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
