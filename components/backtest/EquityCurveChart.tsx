"use client";

import type { EquityPoint } from "@/types/backtest";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface EquityCurveChartProps {
  equityCurve: EquityPoint[];
  initialCapital: number;
}

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 240;
const PADDING = { top: 16, right: 58, bottom: 22, left: 8 };
const PLOT_WIDTH = VIEW_WIDTH - PADDING.left - PADDING.right;
const PLOT_HEIGHT = VIEW_HEIGHT - PADDING.top - PADDING.bottom;

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function EquityCurveChart({ equityCurve, initialCapital }: EquityCurveChartProps) {
  const t = useTranslations();

  if (equityCurve.length < 2) {
    return (
      <div className="glass-panel flex h-48 items-center justify-center rounded-xl text-sm text-text-muted">
        {t.equityCurveChart.notEnoughTrades}
      </div>
    );
  }

  const values = equityCurve.map((point) => point.equity);
  const minEquity = Math.min(initialCapital, ...values);
  const maxEquity = Math.max(initialCapital, ...values);
  const range = maxEquity - minEquity || 1;

  const equityToY = (equity: number) =>
    PADDING.top + ((maxEquity - equity) / range) * PLOT_HEIGHT;
  const indexToX = (index: number) =>
    PADDING.left + (index / (equityCurve.length - 1)) * PLOT_WIDTH;

  const linePath = equityCurve
    .map((point, index) => `${index === 0 ? "M" : "L"}${indexToX(index).toFixed(2)},${equityToY(point.equity).toFixed(2)}`)
    .join(" ");

  const baselineY = equityToY(initialCapital);
  const finalEquity = equityCurve[equityCurve.length - 1].equity;
  const tone = finalEquity >= initialCapital ? "#34d399" : "#f87171";

  const gridDivisions = 4;
  const gridLines = Array.from({ length: gridDivisions + 1 }, (_, i) => {
    const equity = maxEquity - (range * i) / gridDivisions;
    return { y: equityToY(equity), equity };
  });

  return (
    <div className="glass-panel rounded-xl p-3 sm:p-4" dir="ltr">
      <svg
        role="img"
        aria-label={t.equityCurveChart.ariaLabel}
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="none"
        className="h-48 w-full sm:h-56"
      >
        {gridLines.map((grid) => (
          <g key={grid.equity}>
            <line
              x1={PADDING.left}
              x2={VIEW_WIDTH - PADDING.right}
              y1={grid.y}
              y2={grid.y}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={1}
            />
            <text
              x={VIEW_WIDTH - PADDING.right + 8}
              y={grid.y}
              dominantBaseline="middle"
              className="fill-[#63636a] text-[10px]"
            >
              {Math.round(grid.equity).toLocaleString("en-US")}
            </text>
          </g>
        ))}

        <line
          x1={PADDING.left}
          x2={VIEW_WIDTH - PADDING.right}
          y1={baselineY}
          y2={baselineY}
          stroke="#c9a961"
          strokeWidth={1}
          strokeDasharray="4 4"
          opacity={0.5}
        />

        <path d={linePath} fill="none" stroke={tone} strokeWidth={2} />
      </svg>

      <div className="mt-2 flex justify-between text-[11px] text-text-muted">
        <span>{formatDate(equityCurve[0].timestamp)}</span>
        <span>{formatDate(equityCurve[Math.floor(equityCurve.length / 2)].timestamp)}</span>
        <span>{formatDate(equityCurve[equityCurve.length - 1].timestamp)}</span>
      </div>
    </div>
  );
}
