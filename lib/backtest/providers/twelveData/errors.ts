import type { ProviderErrorKind } from "@/types/backtest";

export class ProviderRequestError extends Error {
  readonly kind: ProviderErrorKind;

  constructor(kind: ProviderErrorKind, message: string) {
    super(message);
    this.name = "ProviderRequestError";
    this.kind = kind;
  }
}
