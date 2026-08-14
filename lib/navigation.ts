export interface NavLink {
  /** Key into the "nav" section of the translation dictionary — the label itself is never hardcoded here. */
  labelKey: "overview" | "analysis" | "strategies" | "backtestLab";
  href: string;
}

export const PRIMARY_NAV_LINKS: NavLink[] = [
  { labelKey: "overview", href: "/" },
  { labelKey: "analysis", href: "/#full-analysis" },
  { labelKey: "strategies", href: "/strategies" },
  { labelKey: "backtestLab", href: "/backtest-lab" },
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
