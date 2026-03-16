export interface Coin {
  id: string;
  name: string;
  ticker: string;
  logoUrl: string | null;
  price: number;
  change24h: number;
  sparklineData: number[];
}

export interface CoinDetail extends Coin {
  changeDollar24h: number;
  prediction: Prediction | null;
  signals: Signal[];
}

export interface Prediction {
  coinId: string;
  ticker: string;
  price: number;
  predicted24hChange: number;
  predicted7dChange: number;
  predicted30dChange: number;
  confidence: "high" | "medium" | "low";
  accuracy30d: number;
  target24h: number;
  target7d: number;
}

export interface Sentiment {
  direction: "bullish" | "bearish" | "neutral";
  positiveSignalPct: number;
  summary: string;
}

export interface Indicator {
  name: string;
  value: string;
}

export interface Signal {
  id: string;
  coinId: string;
  ticker: string;
  price: number;
  direction: "buy" | "sell";
  indicators: Indicator[];
  triggeredAt: string;
  status?: "active" | "past";
}

export interface SignalResponse {
  signals: Signal[];
  nextCursor: string | null;
}

export interface ArbitrageOpportunity {
  id: string;
  path: string[];
  hops: number;
  protocol: string;
  profitPct: number;
  profitUsd: number;
  gasUsd: number;
  inputAmount: string;
  inputToken: string;
  tvlUsd: number;
}

export interface PriceHistoryPoint {
  time: number;
  value: number;
}

export type TimeRange = "1h" | "1d" | "1w" | "1m" | "1y" | "all";
export type SignalFilter = "all" | "buy" | "sell" | "past";
export type ArbitrageFilter = "all" | "2-hop" | "3-hop" | "profitable";

export interface NotificationSettings {
  signalAlerts: boolean;
  buySignals: boolean;
  sellSignals: boolean;
  arbitrageAlerts: boolean;
  minProfitThreshold: number;
  predictionChanges: boolean;
}
