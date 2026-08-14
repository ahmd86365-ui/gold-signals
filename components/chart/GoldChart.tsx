import type { Candle, MarketBias, Timeframe } from "@/types/trading";

interface ChartSeries {
  timeframe: Timeframe;
  label: string;
  candles: Candle[];
}

/** Just the price levels a chart needs to draw — decoupled from the full legacy Signal shape. */
export interface ChartLevels {
  entry: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
}

interface GoldChartProps {
  series: ChartSeries[];
  levels: ChartLevels | null;
  bias: MarketBias;
  sourceLabel: "DEMO" | "LIVE";
}

const DISABLED_TIMEFRAMES = ["1M", "5M", "15M"] as const;

/**
 * Tailwind's scanner needs each full class string to appear literally in
 * this file, so the peer group/variant classes for the timeframe selector
 * are precomputed per supported timeframe rather than built with template
 * literals at render time.
 */
type ChartTimeframe = "1H" | "4H" | "1D";

const PEER_INPUT_CLASS: Record<ChartTimeframe, string> = {
  "1H": "peer/tf1h sr-only",
  "4H": "peer/tf4h sr-only",
  "1D": "peer/tf1d sr-only",
};

const PEER_LABEL_CLASS: Record<ChartTimeframe, string> = {
  "1H": "cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium text-text-secondary transition hover:text-text-primary peer-checked/tf1h:bg-gold-soft peer-checked/tf1h:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
  "4H": "cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium text-text-secondary transition hover:text-text-primary peer-checked/tf4h:bg-gold-soft peer-checked/tf4h:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
  "1D": "cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium text-text-secondary transition hover:text-text-primary peer-checked/tf1d:bg-gold-soft peer-checked/tf1d:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
};

const PEER_PANEL_CLASS: Record<ChartTimeframe, string> = {
  "1H": "hidden w-full peer-checked/tf1h:block",
  "4H": "hidden w-full peer-checked/tf4h:block",
  "1D": "hidden w-full peer-checked/tf1d:block",
};

function isChartTimeframe(timeframe: Timeframe): timeframe is ChartTimeframe {
  return timeframe === "1H" || timeframe === "4H" || timeframe === "1D";
}

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 300;
const PADDING = { top: 20, right: 58, bottom: 26, left: 8 };
const PLOT_WIDTH = VIEW_WIDTH - PADDING.left - PADDING.right;
const PLOT_HEIGHT = VIEW_HEIGHT - PADDING.top - PADDING.bottom;
const MAX_POINTS = 60;

const LINE_TONE: Record<MarketBias, { line: string; fillTop: string }> = {
  BULLISH: { line: "#34d399", fillTop: "rgba(52,211,153,0.22)" },
  BEARISH: { line: "#f87171", fillTop: "rgba(248,113,113,0.22)" },
  NEUTRAL: { line: "#c9a961", fillTop: "rgba(201,169,97,0.2)" },
};

function formatAxisLabel(timestamp: number, timeframe: Timeframe): string {
  const date = new Date(timestamp);
  if (timeframe === "1D") {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  }
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

interface LevelLine {
  key: string;
  price: number;
  color: string;
  label: string;
}

function ChartPanel({
  timeframe,
  candles,
  levels,
  bias,
  sourceLabel,
}: {
  timeframe: Timeframe;
  candles: Candle[];
  levels: ChartLevels | null;
  bias: MarketBias;
  sourceLabel: "DEMO" | "LIVE";
}) {
  const bars = candles.slice(-MAX_POINTS);

  if (bars.length < 2) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-line bg-surface-1 text-sm text-text-muted sm:h-80">
        Insufficient market data for the chart.
      </div>
    );
  }

  const levelLines: LevelLine[] =
    levels !== null
      ? [
          { key: "entry", price: levels.entry, color: "#c9a961", label: "Entry" },
          { key: "sl", price: levels.stopLoss, color: "#f87171", label: "SL" },
          { key: "tp1", price: levels.takeProfit1, color: "#34d399", label: "TP1" },
          { key: "tp2", price: levels.takeProfit2, color: "#34d399", label: "TP2" },
        ]
      : [];

  const prices = bars.flatMap((candle) => [candle.high, candle.low]);
  levelLines.forEach((level) => prices.push(level.price));
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;

  const priceToY = (price: number) =>
    PADDING.top + ((maxPrice - price) / priceRange) * PLOT_HEIGHT;
  const indexToX = (index: number) =>
    PADDING.left + (index / (bars.length - 1)) * PLOT_WIDTH;

  const linePoints = bars.map((candle, index) => ({
    x: indexToX(index),
    y: priceToY(candle.close),
  }));
  const linePath = linePoints
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(2)},${point.y.toFixed(2)}`)
    .join(" ");
  const areaPath = `${linePath} L${linePoints[linePoints.length - 1].x.toFixed(2)},${(
    PADDING.top + PLOT_HEIGHT
  ).toFixed(2)} L${linePoints[0].x.toFixed(2)},${(PADDING.top + PLOT_HEIGHT).toFixed(2)} Z`;

  const gridDivisions = 4;
  const gridLines = Array.from({ length: gridDivisions + 1 }, (_, i) => {
    const price = maxPrice - (priceRange * i) / gridDivisions;
    return { y: priceToY(price), price };
  });

  const tone = LINE_TONE[bias];
  const gradientId = `gold-chart-fill-${timeframe}`;
  const lastPoint = linePoints[linePoints.length - 1];

  return (
    <div className="rounded-xl border border-line bg-surface-1 p-3 sm:p-4">
      <svg
        role="img"
        aria-label={`${sourceLabel === "LIVE" ? "Live" : "Demo"} XAUUSD ${timeframe} price chart`}
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="none"
        className="h-64 w-full sm:h-80"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tone.fillTop} />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </linearGradient>
        </defs>

        {gridLines.map((grid) => (
          <g key={grid.price}>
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
              {grid.price.toFixed(0)}
            </text>
          </g>
        ))}

        {levelLines.map((level) => {
          const y = priceToY(level.price);
          return (
            <g key={level.key}>
              <line
                x1={PADDING.left}
                x2={VIEW_WIDTH - PADDING.right}
                y1={y}
                y2={y}
                stroke={level.color}
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={0.7}
              />
              <text
                x={VIEW_WIDTH - PADDING.right + 8}
                y={y}
                dominantBaseline="middle"
                fill={level.color}
                className="text-[10px] font-medium"
              >
                {level.label}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path d={linePath} fill="none" stroke={tone.line} strokeWidth={2} />

        {levels !== null && (
          <circle cx={lastPoint.x} cy={lastPoint.y} r={4} fill={tone.line} stroke="#070809" strokeWidth={1.5} />
        )}
      </svg>

      <div className="mt-2 flex justify-between text-[11px] text-text-muted">
        <span>{formatAxisLabel(bars[0].timestamp, timeframe)}</span>
        <span>{formatAxisLabel(bars[Math.floor(bars.length / 2)].timestamp, timeframe)}</span>
        <span>{formatAxisLabel(bars[bars.length - 1].timestamp, timeframe)}</span>
      </div>
    </div>
  );
}

/**
 * Demo XAUUSD chart with a functional timeframe selector for the
 * resolutions we actually have demo data for (1H native, 4H/1D
 * deterministically aggregated from it). Lower resolutions (1M/5M/15M)
 * are shown disabled since fabricating that granularity would be
 * misleading; the component is structured so a real candlestick chart
 * can replace the SVG panel per timeframe later without changing the
 * selector or the surrounding layout.
 */
export function GoldChart({ series, levels, bias, sourceLabel }: GoldChartProps) {
  const supportedSeries = series.filter((s) => isChartTimeframe(s.timeframe)) as (ChartSeries & {
    timeframe: ChartTimeframe;
  })[];

  return (
    <div className="rounded-2xl border border-line bg-surface-1 p-4 sm:p-5">
      {/*
       * Every element below (title, disabled hints, radio inputs, labels,
       * panels) shares this single flex parent on purpose: Tailwind's
       * peer/peer-checked selector only matches later siblings of a
       * checked peer within the SAME parent, so the radios, their labels,
       * and the panel they reveal all have to live at one flat level.
       */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="mr-auto">
          <p className="text-xs uppercase tracking-[0.18em] text-text-secondary">
            XAUUSD Chart
          </p>
          <p className="mt-1 text-[11px] text-text-muted">
            {sourceLabel === "LIVE" ? "Live data · Twelve Data" : "Demo data · not real-time"}
          </p>
        </div>

        {DISABLED_TIMEFRAMES.map((label) => (
          <span
            key={label}
            aria-disabled="true"
            title="Requires higher-resolution demo data (not yet available)"
            className="cursor-not-allowed rounded-md px-2.5 py-1 text-[11px] font-medium text-text-muted/50"
          >
            {label}
          </span>
        ))}

        {supportedSeries.map((s, index) => (
          <input
            key={s.timeframe}
            type="radio"
            name="gold-chart-timeframe"
            id={`gold-chart-tf-${s.timeframe}`}
            defaultChecked={index === 0}
            className={PEER_INPUT_CLASS[s.timeframe]}
          />
        ))}
        {supportedSeries.map((s) => (
          <label
            key={s.timeframe}
            htmlFor={`gold-chart-tf-${s.timeframe}`}
            className={PEER_LABEL_CLASS[s.timeframe]}
          >
            {s.label}
          </label>
        ))}

        {supportedSeries.map((s) => (
          <div key={s.timeframe} className={PEER_PANEL_CLASS[s.timeframe]}>
            <ChartPanel
              timeframe={s.timeframe}
              candles={s.candles}
              levels={levels}
              bias={bias}
              sourceLabel={sourceLabel}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
