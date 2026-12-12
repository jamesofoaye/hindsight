export function Stat({
  value,
  label,
  className = "",
}: {
  value: string;
  label: string;
  className?: string;
}) {
  return (
    <div className={`h-full rounded-2xl border border-line bg-surface p-4 ${className}`}>
      <div className="tabular-nums font-display text-3xl text-ink">{value}</div>
      <div className="mt-1 text-xs text-ink-faint">{label}</div>
    </div>
  );
}
