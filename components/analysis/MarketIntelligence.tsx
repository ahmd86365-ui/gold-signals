"use client";

import type { DisplaySource } from "@/lib/displaySource";
import { Badge } from "@/components/common/Badge";
import { useTranslations } from "@/lib/i18n/useTranslations";
import type { Dictionary } from "@/lib/i18n/translations/en";

function buildSources(t: Dictionary, displaySource: DisplaySource) {
  const dataSourceDescription =
    displaySource === "LIVE"
      ? t.dataSource.describeLive
      : displaySource === "STALE"
        ? t.dataSource.describeStale
        : t.dataSource.describeDemo;

  return [
    {
      name: t.marketIntelligenceCard.technicalName,
      description: t.marketIntelligenceCard.technicalDescription(dataSourceDescription),
      status: "ACTIVE" as const,
    },
    {
      name: t.marketIntelligenceCard.newsName,
      description: t.marketIntelligenceCard.newsDescription,
      status: "COMING_SOON" as const,
    },
    {
      name: t.marketIntelligenceCard.macroName,
      description: t.marketIntelligenceCard.macroDescription,
      status: "COMING_SOON" as const,
    },
  ];
}

export function MarketIntelligence({ displaySource }: { displaySource: DisplaySource }) {
  const t = useTranslations();
  const sources = buildSources(t, displaySource);

  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-text-secondary">{t.marketIntelligenceCard.title}</p>
      <p className="mt-1 text-[11px] text-text-muted">{t.marketIntelligenceCard.intro}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {sources.map((source) => (
          <div
            key={source.name}
            className={`glass-panel rounded-xl p-4 transition-all duration-300 hover:border-line-strong ${
              source.status === "COMING_SOON" ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="font-medium">{source.name}</p>
              <Badge tone={source.status === "ACTIVE" ? "bullish" : "muted"}>
                {source.status === "ACTIVE" ? t.marketIntelligenceCard.active : t.marketIntelligenceCard.comingSoon}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-text-muted">{source.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
