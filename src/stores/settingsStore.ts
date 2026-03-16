import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MMKV } from "react-native-mmkv";
import type { NotificationSettings } from "../types";

const storage = new MMKV();
const mmkvStorage = {
  getItem: (name: string) => { const value = storage.getString(name); return value ?? null; },
  setItem: (name: string, value: string) => { storage.set(name, value); },
  removeItem: (name: string) => { storage.delete(name); },
};

interface SettingsState {
  notifications: NotificationSettings;
  watchlist: string[];
  setNotificationSetting: <K extends keyof NotificationSettings>(key: K, value: NotificationSettings[K]) => void;
  addToWatchlist: (coinId: string) => void;
  removeFromWatchlist: (coinId: string) => void;
  isWatchlisted: (coinId: string) => boolean;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      notifications: { signalAlerts: true, buySignals: true, sellSignals: true, arbitrageAlerts: true, minProfitThreshold: 0.002, predictionChanges: false },
      watchlist: [],
      setNotificationSetting: (key, value) => set((state) => ({ notifications: { ...state.notifications, [key]: value } })),
      addToWatchlist: (coinId: string) => set((state) => ({ watchlist: state.watchlist.includes(coinId) ? state.watchlist : [...state.watchlist, coinId] })),
      removeFromWatchlist: (coinId: string) => set((state) => ({ watchlist: state.watchlist.filter((id) => id !== coinId) })),
      isWatchlisted: (coinId: string) => get().watchlist.includes(coinId),
    }),
    { name: "cryptopulse-settings", storage: createJSONStorage(() => mmkvStorage) }
  )
);
