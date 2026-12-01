export function ParticipationBar({
  percent,
  className = "",
}: {
  percent: number;
  className?: string;
}) {
  const width = Math.max(0, Math.min(100, percent));
  return (
    <div
      className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100 ${className}`}
      role="img"
      aria-label={`Partisipasi ${percent}%`}
    >
      <div
        className="h-full rounded-full bg-emerald-600 transition-all"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
