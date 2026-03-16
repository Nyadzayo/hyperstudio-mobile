import { USE_MOCK_DATA, API_BASE_URL } from "../utils/constants";
import type { Coin, CoinDetail, Prediction, Sentiment, Signal, SignalResponse, ArbitrageOpportunity, PriceHistoryPoint, TimeRange, SignalFilter } from "../types";
import coinsData from "../mocks/coins.json";
import predictionsData from "../mocks/predictions.json";
import sentimentData from "../mocks/sentiment.json";
import signalsData from "../mocks/signals.json";
import arbitrageData from "../mocks/arbitrage.json";
import { generatePriceHistory } from "../mocks/history";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  async getCoins(): Promise<Coin[]> {
    if (USE_MOCK_DATA) { await delay(300); return coinsData.coins as Coin[]; }
    const data = await fetchJson<{ coins: Coin[] }>("/api/coins");
    return data.coins;
  },
  async getCoinDetail(id: string): Promise<CoinDetail> {
    if (USE_MOCK_DATA) {
      await delay(200);
      const coin = coinsData.coins.find((c) => c.id === id);
      if (!coin) throw new Error("Coin not found");
      const prediction = predictionsData.predictions.find((p) => p.coinId === id);
      const signals = signalsData.signals.filter((s) => s.coinId === id);
      return { ...coin, changeDollar24h: coin.price * (coin.change24h / 100), prediction: prediction || null, signals } as CoinDetail;
    }
    return fetchJson<CoinDetail>(`/api/coins/${id}`);
  },
  async getPriceHistory(coinId: string, range: TimeRange): Promise<PriceHistoryPoint[]> {
    if (USE_MOCK_DATA) {
      await delay(200);
      const coin = coinsData.coins.find((c) => c.id === coinId);
      const basePrice = coin?.price ?? 100;
      const pointsMap: Record<TimeRange, number> = { "1h": 60, "1d": 288, "1w": 168, "1m": 720, "1y": 365, all: 730 };
      return generatePriceHistory(basePrice, pointsMap[range], coin?.change24h ?? 0);
    }
    const data = await fetchJson<{ data: PriceHistoryPoint[] }>(`/api/coins/${coinId}/history?range=${range}`);
    return data.data;
  },
  async getSentiment(): Promise<Sentiment> {
    if (USE_MOCK_DATA) { await delay(150); return sentimentData as Sentiment; }
    return fetchJson<Sentiment>("/api/sentiment");
  },
  async getPredictions(): Promise<Prediction[]> {
    if (USE_MOCK_DATA) { await delay(200); return predictionsData.predictions as Prediction[]; }
    const data = await fetchJson<{ predictions: Prediction[] }>("/api/predictions");
    return data.predictions;
  },
  async getSignals(filter: SignalFilter = "all"): Promise<SignalResponse> {
    if (USE_MOCK_DATA) {
      await delay(250);
      let filtered = signalsData.signals as Signal[];
      if (filter === "buy") filtered = filtered.filter((s) => s.direction === "buy" && s.status !== "past");
      else if (filter === "sell") filtered = filtered.filter((s) => s.direction === "sell" && s.status !== "past");
      else if (filter === "past") filtered = filtered.filter((s) => s.status === "past");
      else filtered = filtered.filter((s) => s.status !== "past");
      return { signals: filtered, nextCursor: null };
    }
    return fetchJson<SignalResponse>(`/api/signals?filter=${filter}`);
  },
  async getArbitrage(): Promise<ArbitrageOpportunity[]> {
    if (USE_MOCK_DATA) { await delay(200); return arbitrageData.opportunities as ArbitrageOpportunity[]; }
    const data = await fetchJson<{ opportunities: ArbitrageOpportunity[] }>("/api/arbitrage");
    return data.opportunities;
  },
};
