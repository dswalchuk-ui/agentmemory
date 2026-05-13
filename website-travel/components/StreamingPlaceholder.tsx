interface Props {
  partial: string;
  status?: string;
}

export function StreamingPlaceholder({ partial, status }: Props) {
  return (
    <div>
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 text-[var(--accent-2)] text-sm">
          <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent-2)] animate-pulse" />
          {status ?? "Planning your trip…"}
        </div>
        {partial && (
          <div className="mt-2 text-[var(--fg)] font-medium text-lg">{partial}</div>
        )}
      </div>
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-[var(--bg-soft)] border border-white/10 p-6 animate-pulse"
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <div className="h-4 w-1/3 bg-white/10 rounded mb-3" />
            <div className="aspect-video bg-white/5 rounded-xl mb-4" />
            <div className="h-3 w-full bg-white/10 rounded mb-2" />
            <div className="h-3 w-5/6 bg-white/10 rounded mb-2" />
            <div className="h-3 w-2/3 bg-white/10 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
