import { Metric } from "@/components/common/Metric";

interface SignalLevelsProps {
  entry: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
}

function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function SignalLevels({
  entry,
  stopLoss,
  takeProfit1,
  takeProfit2,
}: SignalLevelsProps) {
  return (
    <div>
      <Metric label="Entry" value={formatPrice(entry)} />
      <Metric
        label="Stop Loss"
        value={formatPrice(stopLoss)}
        valueClassName="text-red-400"
      />
      <Metric
        label="Take Profit 1"
        value={formatPrice(takeProfit1)}
        valueClassName="text-emerald-400"
      />
      <Metric
        label="Take Profit 2"
        value={formatPrice(takeProfit2)}
        valueClassName="text-emerald-400"
        withDivider={false}
      />
    </div>
  );
}
