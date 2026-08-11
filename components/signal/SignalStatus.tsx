import type { SignalStatus as SignalStatusType } from "@/types/trading";
import { Badge, type BadgeTone } from "@/components/common/Badge";

interface SignalStatusProps {
  status: SignalStatusType;
  createdAt: number;
  validUntil: number;
}

const STATUS_LABEL: Record<SignalStatusType, string> = {
  WAITING: "WAITING",
  ACTIVE: "ACTIVE",
  TP1_HIT: "TP1 HIT",
  TP2_HIT: "TP2 HIT",
  SL_HIT: "SL HIT",
  EXPIRED: "EXPIRED",
  CANCELLED: "CANCELLED",
};

const STATUS_TONE: Record<SignalStatusType, BadgeTone> = {
  WAITING: "neutral",
  ACTIVE: "bullish",
  TP1_HIT: "bullish",
  TP2_HIT: "bullish",
  SL_HIT: "bearish",
  EXPIRED: "muted",
  CANCELLED: "muted",
};

function formatDemoTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

export function SignalStatus({ status, createdAt, validUntil }: SignalStatusProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
      <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>Created (demo): {formatDemoTime(createdAt)}</span>
        <span>Expires (demo): {formatDemoTime(validUntil)}</span>
      </div>
    </div>
  );
}
