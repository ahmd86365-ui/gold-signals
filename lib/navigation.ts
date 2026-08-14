export interface NavLink {
  label: string;
  href: string;
}

export const PRIMARY_NAV_LINKS: NavLink[] = [
  { label: "Overview", href: "/" },
  { label: "Analysis", href: "/#full-analysis" },
  { label: "Strategies", href: "/strategies" },
  { label: "Backtest Lab", href: "/backtest-lab" },
];

/**
 * A link is "current" when it matches the current pathname exactly.
 * Same-page anchor links like `/#full-analysis` are never marked current
 * — stripping the hash would leave "/", which is already "Overview"'s
 * route, and marking two nav items current at once is worse than marking
 * none.
 */
export function isNavLinkActive(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
