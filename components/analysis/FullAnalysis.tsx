import type {
  AlignmentRankingEntry,
  MarketRegime as MarketRegimeType,
  StrategyResult,
} from "@/types/trading";
import type { DisplaySource } from "@/lib/displaySource";
import { MarketRegime } from "@/components/analysis/MarketRegime";
import { StrategyAlignment } from "@/components/analysis/StrategyAlignment";
import { MarketIntelligence } from "@/components/analysis/MarketIntelligence";
import { MarketStatus } from "@/components/market/MarketStatus";

interface FullAnalysisProps {
  regime: MarketRegimeType;
  regimeReasons: string[];
  ranking: AlignmentRankingEntry[];
  results: StrategyResult[];
  session: string;
  isSessionActive: boolean;
  riskLevel: string;
  lastAnalyzedAt: number;
  displaySource: DisplaySource;
}

export function FullAnalysis({
  regime,
  regimeReasons,
  ranking,
  results,
  session,
  isSessionActive,
  riskLevel,
  lastAnalyzedAt,
  displaySource,
}: FullAnalysisProps) {
  return (
    <section id="full-analysis" className="scroll-mt-20 border-t border-line pt-10">
      <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">
        Full Analysis
      </p>
      <h2 className="mt-1 text-xl font-semibold">
        Technical Analysis &amp; Market Regime
      </h2>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <MarketRegime regime={regime} reasons={regimeReasons} displaySource={displaySource} />
        <div className="lg:col-span-2">
          <MarketStatus
            session={session}
            isSessionActive={isSessionActive}
            riskLevel={riskLevel}
            lastAnalyzedAt={lastAnalyzedAt}
            displaySource={displaySource}
          />
        </div>
      </div>

      <div className="mt-10">
        <StrategyAlignment ranking={ranking} results={results} displaySource={displaySource} />
      </div>

      <div className="mt-10">
        <MarketIntelligence displaySource={displaySource} />
      </div>
    </section>
  );
}
