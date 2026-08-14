import type { BacktestTrade } from "@/types/backtest";

interface TradeHistoryTableProps {
  trades: BacktestTrade[];
  strategyName: string;
  maxRows?: number;
}

const EXIT_REASON_LABEL: Record<BacktestTrade["exitReason"], string> = {
  TP1: "TP1",
  TP2: "TP2",
  STOP_LOSS: "Stop Loss",
  SIGNAL_INVALIDATED: "Invalidated",
  END_OF_DATA: "End of Data",
};

const RESULT_COLOR: Record<BacktestTrade["result"], string> = {
  WIN: "text-emerald-400",
  LOSS: "text-red-400",
  BREAKEVEN: "text-text-muted",
};

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

export function TradeHistoryTable({ trades, strategyName, maxRows = 50 }: TradeHistoryTableProps) {
  if (trades.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-surface-1 p-6 text-center text-sm text-text-muted">
        No trades to display.
      </div>
    );
  }

  const shown = trades.slice(-maxRows).reverse();

  return (
    <div>
      {trades.length > maxRows && (
        <p className="mb-2 text-xs text-text-muted">
          Showing the most recent {maxRows} of {trades.length} trades.
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-1 text-start text-[11px] uppercase tracking-wider text-text-secondary">
              <th className="px-3 py-2 font-medium">Date</th>
              <th className="px-3 py-2 font-medium">Strategy</th>
              <th className="px-3 py-2 font-medium">Direction</th>
              <th className="px-3 py-2 font-medium">Entry</th>
              <th className="px-3 py-2 font-medium">Exit</th>
              <th className="px-3 py-2 font-medium">SL</th>
              <th className="px-3 py-2 font-medium">TP</th>
              <th className="px-3 py-2 font-medium">R</th>
              <th className="px-3 py-2 font-medium">P&amp;L</th>
              <th className="px-3 py-2 font-medium">Result</th>
              <th className="px-3 py-2 font-medium">Exit Reason</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((trade) => (
              <tr
                key={`${trade.entryTime}-${trade.exitTime}`}
                className="border-b border-line/60 text-text-secondary last:border-b-0"
              >
                <td className="px-3 py-2 whitespace-nowrap text-text-primary">
                  {formatDate(trade.entryTime)}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">{strategyName}</td>
                <td
                  className={`px-3 py-2 font-medium ${
                    trade.direction === "BUY" ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {trade.direction}
                </td>
                <td className="px-3 py-2">${trade.entryPrice.toFixed(2)}</td>
                <td className="px-3 py-2">${trade.exitPrice.toFixed(2)}</td>
                <td className="px-3 py-2">${trade.stopLoss.toFixed(2)}</td>
                <td className="px-3 py-2">
                  ${(trade.exitReason === "TP2" ? trade.takeProfit2 : trade.takeProfit1).toFixed(2)}
                </td>
                <td className="px-3 py-2">
                  {trade.rMultiple >= 0 ? "+" : ""}
                  {trade.rMultiple.toFixed(2)}R
                </td>
                <td className={`px-3 py-2 font-medium ${RESULT_COLOR[trade.result]}`}>
                  {trade.pnl >= 0 ? "+" : "-"}${Math.abs(trade.pnl).toFixed(2)}
                </td>
                <td className={`px-3 py-2 font-medium ${RESULT_COLOR[trade.result]}`}>
                  {trade.result}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {EXIT_REASON_LABEL[trade.exitReason]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
