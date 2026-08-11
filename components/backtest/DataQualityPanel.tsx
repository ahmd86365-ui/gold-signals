import type { DataQualityReport, DataQualityStatus } from "@/types/backtest";
import { Badge, type BadgeTone } from "@/components/common/Badge";

interface DataQualityPanelProps {
  quality: DataQualityReport;
}

const STATUS_TONE: Record<DataQualityStatus, BadgeTone> = {
  GOOD: "bullish",
  FAIR: "neutral",
  POOR: "bearish",
  NO_DATA: "muted",
};

function formatDate(timestamp: number | null): string {
  if (timestamp === null) return "—";
  return new Date(timestamp).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

export function DataQualityPanel({ quality }: DataQualityPanelProps) {
  return (
    <div className="rounded-xl border border-line bg-surface-1 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-wider text-text-secondary">Data Quality</p>
        <Badge tone={STATUS_TONE[quality.status]}>{quality.status}</Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-muted">Symbol</p>
          <p className="mt-1 text-text-primary">{quality.symbol}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-muted">Timeframe</p>
          <p className="mt-1 text-text-primary">{quality.timeframe}</p>
        </div>
        <div className="col-span-2">
          <p className="text-[11px] uppercase tracking-wider text-text-muted">Coverage</p>
          <p className="mt-1 text-text-primary">
            {formatDate(quality.coverageStart)} → {formatDate(quality.coverageEnd)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-muted">Candles</p>
          <p className="mt-1 text-text-primary">{quality.candleCount.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-muted">Missing Intervals</p>
          <p className="mt-1 text-text-primary">{quality.missingIntervals.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-muted">Duplicates</p>
          <p className="mt-1 text-text-primary">{quality.duplicateCount.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-muted">Invalid Candles</p>
          <p className="mt-1 text-text-primary">{quality.invalidCount.toLocaleString()}</p>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-4 text-text-muted">
        Missing candles and invalid rows are counted, never invented or
        filled in. Different data providers and brokers can have slightly
        different prices, spreads, timestamps and candle construction —
        backtest results depend on the selected data source.
      </p>
    </div>
  );
}
