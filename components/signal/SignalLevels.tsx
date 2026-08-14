"use client";

import { Metric } from "@/components/common/Metric";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface SignalLevelsProps {
  entry: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
}

function formatPrice(value: number) {
  return <span dir="ltr">${value.toFixed(2)}</span>;
}

export function SignalLevels({
  entry,
  stopLoss,
  takeProfit1,
  takeProfit2,
}: SignalLevelsProps) {
  const t = useTranslations();
  return (
    <div>
      <Metric label={t.signalLevels.entry} value={formatPrice(entry)} />
      <Metric
        label={t.signalLevels.stopLoss}
        value={formatPrice(stopLoss)}
        valueClassName="text-red-400"
      />
      <Metric
        label={t.signalLevels.takeProfit1}
        value={formatPrice(takeProfit1)}
        valueClassName="text-emerald-400"
      />
      <Metric
        label={t.signalLevels.takeProfit2}
        value={formatPrice(takeProfit2)}
        valueClassName="text-emerald-400"
        withDivider={false}
      />
    </div>
  );
}
