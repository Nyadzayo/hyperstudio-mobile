import { create } from "zustand";
import type { Signal, SignalFilter } from "../types";
import { api } from "../services/api";

interface SignalState {
  signals: Signal[];
  filter: SignalFilter;
  loading: boolean;
  error: string | null;
  fetchSignals: (filter?: SignalFilter) => Promise<void>;
  setFilter: (filter: SignalFilter) => void;
}

export const useSignalStore = create<SignalState>((set, get) => ({
  signals: [], filter: "all", loading: false, error: null,
  fetchSignals: async (filter?: SignalFilter) => {
    const activeFilter = filter ?? get().filter;
    set({ loading: true, error: null, filter: activeFilter });
    try { const response = await api.getSignals(activeFilter); set({ signals: response.signals, loading: false }); }
    catch (e) { set({ error: "Failed to load signals", loading: false }); }
  },
  setFilter: (filter: SignalFilter) => { set({ filter }); get().fetchSignals(filter); },
}));
