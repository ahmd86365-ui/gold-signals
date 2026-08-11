import Link from "next/link";
import { StatusIndicator } from "@/components/common/StatusIndicator";

const NAV_LINKS = [
  { label: "Overview", href: "/", current: true },
  { label: "Analysis", href: "/#full-analysis", current: false },
  { label: "Strategies", href: "/strategies", current: false },
  { label: "Backtest Lab", href: "/backtest-lab", current: false },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface-0/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-6">
        <div>
          <p className="text-lg font-semibold tracking-tight sm:text-xl">
            GOLD<span className="text-gold">.</span>SIGNALS
          </p>
          <p className="mt-0.5 hidden text-[10px] uppercase tracking-[0.25em] text-text-muted sm:block">
            XAUUSD Market Intelligence
          </p>
        </div>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 text-sm text-text-secondary md:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={link.current ? "page" : undefined}
              className={`rounded uppercase tracking-wide transition hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                link.current ? "text-text-primary" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <StatusIndicator label="DEMO DATA" tone="gold" />
          </div>
          <button
            type="button"
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-text-secondary transition hover:border-line-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:px-4 sm:py-2 sm:text-sm"
          >
            Login
          </button>
        </div>
      </div>
    </header>
  );
}
