import type { MarketBias, MarketSymbol } from "@/types/trading";
import { StatusIndicator, type StatusTone } from "@/components/common/StatusIndicator";

interface MarketHeaderProps {
  symbol: MarketSymbol;
  price: number;
  changePercent: number;
  bias: MarketBias;
  isMarketActive: boolean;
  sourceLabel: "DEMO" | "LIVE" | "STALE";
}

const BIAS_TEXT_COLOR: Record<MarketBias, string> = {
  BULLISH: "text-emerald-400",
  BEARISH: "text-red-400",
  NEUTRAL: "text-amber-400",
};

const SOURCE_STATUS: Record<"DEMO" | "LIVE" | "STALE", { label: string; tone: StatusTone; pulse: boolean }> = {
  DEMO: { label: "DEMO DATA", tone: "muted", pulse: false },
  LIVE: { label: "LIVE", tone: "gold", pulse: true },
  STALE: { label: "STALE DATA", tone: "neutral", pulse: false },
};

export function MarketHeader({
  symbol,
  price,
  changePercent,
  bias,
  isMarketActive,
  sourceLabel,
}: MarketHeaderProps) {
  const isPositiveChange = changePercent >= 0;
  const status = SOURCE_STATUS[sourceLabel];

  return (
    <section className="border-b border-line pb-8 pt-2 sm:pt-4">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">
              {symbol}
            </p>
            <span className="text-xs text-text-muted">· Gold / US Dollar</span>
            <StatusIndicator label={status.label} tone={status.tone} pulse={status.pulse} />
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-4">
            <span className="text-4xl font-semibold tracking-tight sm:text-5xl">
              ${price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
            <span
              className={`text-sm font-medium ${
                isPositiveChange ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {isPositiveChange ? "+" : ""}
              {changePercent.toFixed(2)}%
            </span>
          </div>

          <div className="mt-3">
            <StatusIndicator
              label={isMarketActive ? "MARKET ACTIVE" : "MARKET CLOSED"}
              tone={isMarketActive ? "bullish" : "muted"}
              pulse={isMarketActive}
            />
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-text-secondary">
            Market Bias
          </p>
          <p className={`mt-2 text-2xl font-semibold ${BIAS_TEXT_COLOR[bias]}`}>
            {bias}
          </p>
        </div>
      </div>
    </section>
  );
}
