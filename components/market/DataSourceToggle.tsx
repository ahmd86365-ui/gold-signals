import Link from "next/link";

interface DataSourceToggleProps {
  active: "DEMO" | "LIVE";
}

const OPTION_CLASS =
  "rounded-lg border border-line px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-text-secondary transition hover:text-text-primary aria-[current=page]:border-gold/40 aria-[current=page]:bg-gold-soft aria-[current=page]:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * Plain server-rendered navigation between the demo and live dashboard —
 * no client JS needed, mirrors the DEMO/REAL_HISTORICAL radios in
 * components/backtest/BacktestConfigForm.tsx but as page links since
 * there's no other form state to submit alongside it.
 */
export function DataSourceToggle({ active }: DataSourceToggleProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/?source=demo" aria-current={active === "DEMO" ? "page" : undefined} className={OPTION_CLASS}>
        Demo Data
      </Link>
      <Link href="/?source=live" aria-current={active === "LIVE" ? "page" : undefined} className={OPTION_CLASS}>
        Live Data
      </Link>
      <span className="text-[11px] text-text-muted">
        Live Data requires TWELVE_DATA_API_KEY on the server.
      </span>
    </div>
  );
}
