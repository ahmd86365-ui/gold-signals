import { PrimaryNav } from "@/components/layout/PrimaryNav";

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

        <PrimaryNav className="hidden items-center gap-8 text-sm text-text-secondary md:flex" />
      </div>
    </header>
  );
}
