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
      className={`flex items-center justify-between py-3 ${
        withDivider ? "border-b border-line" : ""
      }`}
    >
      <span className="text-xs uppercase tracking-wider text-text-secondary">
        {label}
      </span>
      <span className={`font-medium ${valueClassName}`}>{value}</span>
    </div>
  );
}
