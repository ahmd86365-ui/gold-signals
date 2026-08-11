import Link from "next/link";

interface NavItem {
  label: string;
  href: string;
  current?: boolean;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/", current: true, path: "M3 11.5 12 4l9 7.5M5 10v9h5v-6h4v6h5v-9" },
  { label: "Analysis", href: "/#full-analysis", path: "M4 19h16M8 19V9m4 10V5m4 14v-7" },
  { label: "Strategies", href: "/strategies", path: "M4 17V9m6 8V5m6 12v-6m5-6-6 6-4-4-6 6" },
  { label: "Backtest", href: "/backtest-lab", path: "M12 8v5l3 2M20 12a8 8 0 1 1-3-6.2M20 4v5h-5" },
];

export function MobileNavigation() {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface-1/95 backdrop-blur md:hidden"
    >
      <div className="mx-auto flex max-w-7xl items-stretch justify-around px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            aria-current={item.current ? "page" : undefined}
            className={`flex min-w-[4rem] flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              item.current ? "text-gold" : "text-text-muted hover:text-text-secondary"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={item.path} />
            </svg>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
