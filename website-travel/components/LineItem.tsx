interface Props {
  icon: string;
  title: string;
  subtitle?: string;
  priceUsd: number;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function LineItem({ icon, title, subtitle, priceUsd }: Props) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-white/5 last:border-b-0">
      <div className="text-xl leading-none mt-0.5" aria-hidden>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm">{title}</div>
        {subtitle && <div className="text-xs text-[var(--fg-muted)] mt-0.5">{subtitle}</div>}
      </div>
      <div className="text-sm tabular-nums text-[var(--fg)]">{usd.format(priceUsd)}</div>
    </div>
  );
}
