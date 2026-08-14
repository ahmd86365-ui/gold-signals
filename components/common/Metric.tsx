import type { ReactNode } from "react";

interface MetricProps {
  label: string;
  value: ReactNode;
  valueClassName?: string;
  withDivider?: boolean;
}

export function Metric({
  label,
  value,
  valueClassName = "text-text-primary",
  withDivider = true,
}: MetricProps) {
  return (
    <div
      className={`flex items-center justify-between py-3 transition-colors duration-200 ${
        withDivider ? "border-b border-line/70" : ""
      }`}
    >
      <span className="text-xs uppercase tracking-wider text-text-secondary">
        {label}
      </span>
      <span className={`text-[15px] font-medium tabular-nums ${valueClassName}`}>{value}</span>
    </div>
  );
}
