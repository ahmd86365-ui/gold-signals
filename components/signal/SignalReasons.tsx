interface SignalReasonsProps {
  reasons: string[];
}

const MAX_REASONS = 5;

export function SignalReasons({ reasons }: SignalReasonsProps) {
  const shown = reasons.slice(0, MAX_REASONS);

  if (shown.length === 0) return null;

  return (
    <div className="rounded-xl border border-line bg-surface-2 p-4">
      <p className="text-xs uppercase tracking-wider text-text-secondary">
        Why This Setup?
      </p>
      <ul className="mt-3 space-y-2 text-sm text-text-secondary">
        {shown.map((reason) => (
          <li key={reason} className="flex items-start gap-2">
            <span className="mt-0.5 text-emerald-400" aria-hidden="true">
              ✓
            </span>
            <span>{reason}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
