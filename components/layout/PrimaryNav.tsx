"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV_LINKS, isNavLinkActive } from "@/lib/navigation";

/**
 * Desktop primary navigation used by the Header — a client component
 * (usePathname requires one) so the active link always reflects the real
 * current route instead of a hardcoded guess. Styling is fixed here
 * (rather than passed as a prop) because Server Components can't pass
 * function props across the client-component boundary.
 */
export function PrimaryNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className={className}>
      {PRIMARY_NAV_LINKS.map((link) => {
        const active = isNavLinkActive(pathname, link.href);
        return (
          <Link
            key={link.label}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded uppercase tracking-wide transition hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              active ? "text-text-primary" : ""
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
