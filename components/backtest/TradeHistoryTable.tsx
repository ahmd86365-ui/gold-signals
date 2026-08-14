"use client";

import type { BacktestTrade } from "@/types/backtest";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface TradeHistoryTableProps {
  trades: BacktestTrade[];
  strategyId: string;
  maxRows?: number;
}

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

export function TradeHistoryTable({ trades, strategyId, maxRows = 50 }: TradeHistoryTableProps) {
  const t = useTranslations();
  const s = t.tradeHistoryTable;
  const strategyName = t.strategyNames[strategyId as keyof typeof t.strategyNames] ?? strategyId;

  if (trades.length === 0) {
    return (
      <div className="glass-panel rounded-xl p-6 text-center text-sm text-text-muted">
        {s.noTrades}
      </div>
    );
  }

  const shown = trades.slice(-maxRows).reverse();

  return (
    <div>
      {trades.length > maxRows && (
        <p className="mb-2 text-xs text-text-muted">{s.showingRecent(maxRows, trades.length)}</p>
      )}
      <div className="glass-panel overflow-x-auto rounded-xl">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-1/60 text-start text-[11px] uppercase tracking-wider text-text-secondary">
              <th className="px-3 py-2 font-medium">{s.date}</th>
              <th className="px-3 py-2 font-medium">{s.strategy}</th>
              <th className="px-3 py-2 font-medium">{s.direction}</th>
              <th className="px-3 py-2 font-medium">{s.entry}</th>
              <th className="px-3 py-2 font-medium">{s.exit}</th>
              <th className="px-3 py-2 font-medium">{s.sl}</th>
              <th className="px-3 py-2 font-medium">{s.tp}</th>
              <th className="px-3 py-2 font-medium">{s.r}</th>
              <th className="px-3 py-2 font-medium">{s.pnl}</th>
              <th className="px-3 py-2 font-medium">{s.result}</th>
              <th className="px-3 py-2 font-medium">{s.exitReason}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((trade) => (
              <tr
                key={`${trade.entryTime}-${trade.exitTime}`}
                className="border-b border-line/60 text-text-secondary transition-colors duration-150 last:border-b-0 hover:bg-white/[0.03]"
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
                <td className="px-3 py-2 tabular-nums">${trade.entryPrice.toFixed(2)}</td>
                <td className="px-3 py-2 tabular-nums">${trade.exitPrice.toFixed(2)}</td>
                <td className="px-3 py-2 tabular-nums">${trade.stopLoss.toFixed(2)}</td>
                <td className="px-3 py-2 tabular-nums">
                  ${(trade.exitReason === "TP2" ? trade.takeProfit2 : trade.takeProfit1).toFixed(2)}
                </td>
                <td className="px-3 py-2 tabular-nums">
                  {trade.rMultiple >= 0 ? "+" : ""}
                  {trade.rMultiple.toFixed(2)}R
                </td>
                <td className={`px-3 py-2 font-medium tabular-nums ${RESULT_COLOR[trade.result]}`}>
                  {trade.pnl >= 0 ? "+" : "-"}${Math.abs(trade.pnl).toFixed(2)}
                </td>
                <td className={`px-3 py-2 font-medium ${RESULT_COLOR[trade.result]}`}>
                  {trade.result}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {s.exitReasons[trade.exitReason]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
