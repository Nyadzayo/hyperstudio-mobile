import { create } from "zustand";
import type { Coin, CoinDetail, PriceHistoryPoint, TimeRange } from "../types";
import { api } from "../services/api";

interface CoinState {
  coins: Coin[];
  selectedCoin: CoinDetail | null;
  priceHistory: PriceHistoryPoint[];
  selectedRange: TimeRange;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  activeFilter: string;
  fetchCoins: () => Promise<void>;
  fetchCoinDetail: (id: string) => Promise<void>;
  fetchPriceHistory: (coinId: string, range: TimeRange) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setActiveFilter: (filter: string) => void;
}

export const useCoinStore = create<CoinState>((set, get) => ({
  coins: [], selectedCoin: null, priceHistory: [], selectedRange: "1d",
  loading: false, error: null, searchQuery: "", activeFilter: "All",
  fetchCoins: async () => {
    set({ loading: true, error: null });
    try { const coins = await api.getCoins(); set({ coins, loading: false }); }
    catch (e) { set({ error: "Failed to load coins", loading: false }); }
  },
  fetchCoinDetail: async (id: string) => {
    set({ loading: true, error: null });
    try { const detail = await api.getCoinDetail(id); set({ selectedCoin: detail, loading: false }); }
    catch (e) { set({ error: "Failed to load coin detail", loading: false }); }
  },
  fetchPriceHistory: async (coinId: string, range: TimeRange) => {
    set({ selectedRange: range });
    try { const history = await api.getPriceHistory(coinId, range); set({ priceHistory: history }); }
    catch (e) { /* Keep previous data on error */ }
  },
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setActiveFilter: (filter: string) => set({ activeFilter: filter }),
}));
