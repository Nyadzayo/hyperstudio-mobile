import { create } from "zustand";
import type { ArbitrageOpportunity, ArbitrageFilter } from "../types";
import { api } from "../services/api";

interface ArbitrageState {
  opportunities: ArbitrageOpportunity[];
  filter: ArbitrageFilter;
  loading: boolean;
  error: string | null;
  lastUpdated: number | null;
  isConnected: boolean;
  fetchOpportunities: () => Promise<void>;
  setFilter: (filter: ArbitrageFilter) => void;
  setConnected: (connected: boolean) => void;
}

export const useArbitrageStore = create<ArbitrageState>((set, get) => ({
  opportunities: [], filter: "all", loading: false, error: null, lastUpdated: null, isConnected: true,
  fetchOpportunities: async () => {
    set({ loading: true, error: null });
    try { const opportunities = await api.getArbitrage(); set({ opportunities, loading: false, lastUpdated: Date.now() }); }
    catch (e) { set({ error: "Failed to load arbitrage", loading: false }); }
  },
  setFilter: (filter: ArbitrageFilter) => set({ filter }),
  setConnected: (connected: boolean) => set({ isConnected: connected }),
}));
