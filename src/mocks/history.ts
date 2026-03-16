import { PriceHistoryPoint } from "../types";

export function generatePriceHistory(basePrice: number, points: number, trendPct: number): PriceHistoryPoint[] {
  const data: PriceHistoryPoint[] = [];
  let price = basePrice * (1 - trendPct / 100);
  const now = Math.floor(Date.now() / 1000);
  const interval = Math.floor(86400 / points);
  const volatility = basePrice > 1000 ? 0.002 : 0.005;
  for (let i = 0; i < points; i++) {
    const change = (Math.random() - 0.48 + trendPct * 0.00002) * volatility;
    price = price * (1 + change);
    if (Math.random() < 0.08) {
      price = price * (1 + (Math.random() - 0.45) * volatility * 3);
    }
    data.push({ time: now - (points - i) * interval, value: Math.round(price * 100) / 100 });
  }
  return data;
}
