"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { PRIMARY_NAV_LINKS, isNavLinkActive } from "@/lib/navigation";
import { useTranslations } from "@/lib/i18n/useTranslations";

/** Keyed by href — same route set as PRIMARY_NAV_LINKS, plus the icon this bar needs. */
const NAV_ICON_PATH: Record<string, string> = {
  "/": "M3 11.5 12 4l9 7.5M5 10v9h5v-6h4v6h5v-9",
  "/#full-analysis": "M4 19h16M8 19V9m4 10V5m4 14v-7",
  "/strategies": "M4 17V9m6 8V5m6 12v-6m5-6-6 6-4-4-6 6",
  "/backtest-lab": "M12 8v5l3 2M20 12a8 8 0 1 1-3-6.2M20 4v5h-5",
};

export function MobileNavigation() {
  const pathname = usePathname();
  const t = useTranslations();

  return (
    <nav
      aria-label={t.nav.primary}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface-1/90 backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto flex max-w-7xl items-stretch justify-around px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {PRIMARY_NAV_LINKS.map((link) => {
          const active = isNavLinkActive(pathname, link.href);
          return (
            <Link
              key={link.labelKey}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-[4rem] flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-medium tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                active ? "text-gold" : "text-text-muted hover:text-text-secondary"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className={`h-5 w-5 transition-[filter] duration-200 ${
                  active ? "drop-shadow-[0_0_6px_var(--gold-glow)]" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={NAV_ICON_PATH[link.href]} />
              </svg>
              {t.nav[link.labelKey]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
