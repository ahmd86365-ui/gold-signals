import type { DisplaySource } from "@/lib/displaySource";
import { describeDisplaySource } from "@/lib/displaySource";
import { Badge } from "@/components/common/Badge";

function buildSources(displaySource: DisplaySource) {
  return [
    {
      name: "Technical",
      description: `EMA, breakout and pullback analysis on ${describeDisplaySource(displaySource)}.`,
      status: "ACTIVE" as const,
    },
    {
      name: "News",
      description: "Real-time headline and event integration.",
      status: "COMING_SOON" as const,
    },
    {
      name: "Macro",
      description: "Rates, USD strength and macro event integration.",
      status: "COMING_SOON" as const,
    },
  ];
}

export function MarketIntelligence({ displaySource }: { displaySource: DisplaySource }) {
  const sources = buildSources(displaySource);
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-text-secondary">
        Market Intelligence
      </p>
      <p className="mt-1 text-[11px] text-text-muted">
        The engine is built to combine multiple intelligence sources. Only
        technical analysis is active today — no news or sentiment data is
        used or fabricated.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {sources.map((source) => (
          <div
            key={source.name}
            className={`rounded-xl border border-line bg-surface-1 p-4 ${
              source.status === "COMING_SOON" ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="font-medium">{source.name}</p>
              <Badge tone={source.status === "ACTIVE" ? "bullish" : "muted"}>
                {source.status === "ACTIVE" ? "ACTIVE" : "COMING SOON"}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-text-muted">{source.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
