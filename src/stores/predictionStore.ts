import { create } from "zustand";
import type { Prediction, Sentiment } from "../types";
import { api } from "../services/api";

interface PredictionState {
  predictions: Prediction[];
  sentiment: Sentiment | null;
  loading: boolean;
  error: string | null;
  fetchPredictions: () => Promise<void>;
  fetchSentiment: () => Promise<void>;
}

export const usePredictionStore = create<PredictionState>((set) => ({
  predictions: [], sentiment: null, loading: false, error: null,
  fetchPredictions: async () => {
    set({ loading: true, error: null });
    try { const predictions = await api.getPredictions(); set({ predictions, loading: false }); }
    catch (e) { set({ error: "Failed to load predictions", loading: false }); }
  },
  fetchSentiment: async () => {
    try { const sentiment = await api.getSentiment(); set({ sentiment }); }
    catch (e) { /* Non-critical */ }
  },
}));
