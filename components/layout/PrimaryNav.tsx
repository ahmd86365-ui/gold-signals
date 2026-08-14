"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV_LINKS, isNavLinkActive } from "@/lib/navigation";
import { useTranslations } from "@/lib/i18n/useTranslations";

/**
 * Desktop primary navigation used by the Header — a client component
 * (usePathname requires one) so the active link always reflects the real
 * current route instead of a hardcoded guess. Styling is fixed here
 * (rather than passed as a prop) because Server Components can't pass
 * function props across the client-component boundary.
 */
export function PrimaryNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const t = useTranslations();

  return (
    <nav aria-label={t.nav.primary} className={className}>
      {PRIMARY_NAV_LINKS.map((link) => {
        const active = isNavLinkActive(pathname, link.href);
        return (
          <Link
            key={link.labelKey}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`group relative rounded py-1 uppercase tracking-wide transition-colors duration-200 hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              active ? "text-text-primary" : ""
            }`}
          >
            {t.nav[link.labelKey]}
            <span
              className={`absolute -bottom-1 start-0 h-px w-full origin-left rtl:origin-right bg-gold transition-transform duration-300 ease-out ${
                active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-hover:opacity-50"
              }`}
              aria-hidden="true"
            />
          </Link>
        );
      })}
    </nav>
  );
}
