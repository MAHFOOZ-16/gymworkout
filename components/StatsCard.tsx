export function StatsCard({
  label,
  value,
  accent = "var(--green)",
}: {
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="terminal-card p-4">
      <div className="text-[10px] uppercase tracking-[2px] text-[var(--dim)]">{label}</div>
      <div className="display mt-2 text-4xl" style={{ color: accent }}>
        {value}
      </div>
    </div>
  );
}
