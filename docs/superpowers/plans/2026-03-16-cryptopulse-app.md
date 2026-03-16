# CryptoPulse Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React Native (Expo) cross-platform crypto prediction app with dashboard, markets, signals, arbitrage, and settings screens — running against mock data.

**Architecture:** Expo managed workflow with React Navigation bottom tabs. Zustand stores for state (coins, signals, arbitrage, settings). Mock API layer that mirrors the real API contract so screens are backend-ready. `react-native-wagmi-charts` for production-grade charting.

**Tech Stack:** React Native, Expo SDK 52, TypeScript, React Navigation 7, Zustand, Nativewind 4, react-native-wagmi-charts, react-native-mmkv, Jest + React Native Testing Library.

---

## File Structure

```
src/
├── app/                          # Expo Router / entry
│   └── _layout.tsx               # Root layout with tab navigator
├── components/
│   ├── CoinIcon.tsx              # Coin logo with brand color fallback
│   ├── CoinRow.tsx               # Reusable coin row (icon, name, sparkline, price)
│   ├── EmptyState.tsx            # Centered icon + message + optional action
│   ├── ErrorState.tsx            # Error icon + "Try Again" button
│   ├── ConnectionBanner.tsx      # "Reconnecting..." banner
│   ├── SectionHeader.tsx         # Uppercase label + optional "See all" link
│   ├── SignalRow.tsx             # Signal list row with indicators
│   ├── ArbitrageRow.tsx          # Arbitrage opportunity row
│   ├── FilterChips.tsx           # Horizontal chip selector
│   ├── SegmentedControl.tsx      # iOS-style segmented control
│   └── TimePills.tsx             # Time range selector (1H, 1D, 1W...)
├── screens/
│   ├── DashboardScreen.tsx       # Home tab
│   ├── MarketsScreen.tsx         # Markets tab
│   ├── CoinDetailScreen.tsx      # Drill-in from Markets
│   ├── SignalsScreen.tsx         # Signals tab
│   ├── ArbitrageScreen.tsx       # Arbitrage tab
│   └── SettingsScreen.tsx        # Settings tab
├── stores/
│   ├── coinStore.ts              # Coins, prices, sparklines
│   ├── predictionStore.ts        # Predictions, sentiment
│   ├── signalStore.ts            # Signals
│   ├── arbitrageStore.ts         # Arbitrage opportunities
│   └── settingsStore.ts          # Notification prefs, watchlist (persisted via MMKV)
├── services/
│   ├── api.ts                    # API client — mock or real based on flag
│   └── ws.ts                     # WebSocket client with reconnection logic
├── mocks/
│   ├── coins.json                # Coin list fixture
│   ├── predictions.json          # Predictions fixture
│   ├── sentiment.json            # Sentiment fixture
│   ├── signals.json              # Signals fixture
│   ├── arbitrage.json            # Arbitrage fixture
│   └── history.ts                # Generate realistic price history data
├── theme/
│   └── tokens.ts                 # Color tokens, typography constants
├── types/
│   └── index.ts                  # TypeScript interfaces for API responses
└── utils/
    ├── format.ts                 # Price formatting, time ago, percentage
    └── constants.ts              # API base URL, feature flags
```

---

## Chunk 1: Project Setup, Theme & Types

### Task 1: Initialize Expo project

**Files:**
- Create: `package.json`, `app.json`, `tsconfig.json` (via expo init)
- Create: `.gitignore` (update existing)

- [ ] **Step 1: Create Expo project**

```bash
npx create-expo-app@latest CryptoPulse --template blank-typescript
```

Move contents from generated `CryptoPulse/` into the project root.

- [ ] **Step 2: Install core dependencies**

```bash
npx expo install react-native-mmkv zustand nativewind tailwindcss@3.4 react-native-reanimated react-native-gesture-handler react-native-screens react-native-safe-area-context @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack react-native-wagmi-charts react-native-svg
```

- [ ] **Step 3: Install dev dependencies**

```bash
npm install -D @testing-library/react-native @testing-library/jest-native jest-expo @types/react
```

- [ ] **Step 4: Configure Nativewind**

Create `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0b0f1a",
        surface: "#131928",
        "surface-elevated": "#1c2438",
        divider: "#151b2e",
        "text-primary": "#ffffff",
        "text-secondary": "#9ca3af",
        "text-muted": "#4b5563",
        "text-dim": "#374151",
        positive: "#10b981",
        negative: "#ef4444",
        accent: "#06b6d4",
        warning: "#fbbf24",
      },
    },
  },
  plugins: [],
};
```

Create `metro.config.js`:

```js
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
module.exports = withNativeWind(getDefaultConfig(__dirname), {
  input: "./global.css",
});
```

Create `global.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Add to `babel.config.js`:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
  };
};
```

Create `nativewind-env.d.ts`:

```ts
/// <reference types="nativewind/types" />
```

- [ ] **Step 5: Verify app runs**

```bash
npx expo start
```

Press `i` for iOS simulator or `a` for Android. Verify blank app renders.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: initialize Expo project with Nativewind and core deps"
```

### Task 2: Define TypeScript types

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: Create types file**

```ts
// src/types/index.ts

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
  triggeredAt: string; // ISO 8601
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
  time: number; // unix timestamp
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
  minProfitThreshold: number; // 0.001, 0.002, 0.005, 0.01
  predictionChanges: boolean;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add TypeScript interfaces for API contract"
```

### Task 3: Define theme tokens

**Files:**
- Create: `src/theme/tokens.ts`

- [ ] **Step 1: Create theme tokens**

```ts
// src/theme/tokens.ts

export const colors = {
  background: "#0b0f1a",
  surface: "#131928",
  surfaceElevated: "#1c2438",
  divider: "#151b2e",
  textPrimary: "#ffffff",
  textSecondary: "#9ca3af",
  textMuted: "#4b5563",
  textDim: "#374151",
  positive: "#10b981",
  negative: "#ef4444",
  accent: "#06b6d4",
  warning: "#fbbf24",
} as const;

export const typography = {
  largeTitle: {
    fontSize: 28,
    fontWeight: "700" as const,
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  priceLarge: {
    fontSize: 34,
    fontWeight: "800" as const,
    letterSpacing: -1,
    color: colors.textPrimary,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 13,
    fontWeight: "400" as const,
    color: colors.textSecondary,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "500" as const,
    textTransform: "uppercase" as const,
    letterSpacing: 0.8,
    color: colors.textMuted,
  },
  caption: {
    fontSize: 11,
    fontWeight: "400" as const,
    color: colors.textMuted,
  },
} as const;

// Coin brand colors for icon fallback
export const coinBrands: Record<string, { color: string; bg: string }> = {
  BTC: { color: "#f7931a", bg: "#1c1a10" },
  ETH: { color: "#627eea", bg: "#1a1a2e" },
  SOL: { color: "#9945FF", bg: "#1c1c3a" },
  AVAX: { color: "#e84142", bg: "#1c1015" },
  LINK: { color: "#2a5ada", bg: "#0f1a2e" },
  UNI: { color: "#ff007a", bg: "#1c102a" },
};
```

- [ ] **Step 2: Commit**

```bash
git add src/theme/tokens.ts
git commit -m "feat: add design tokens for colors, typography, coin brands"
```

### Task 4: Create utility functions

**Files:**
- Create: `src/utils/format.ts`
- Create: `src/utils/constants.ts`
- Create: `src/__tests__/format.test.ts`

- [ ] **Step 1: Write tests for format utilities**

```ts
// src/__tests__/format.test.ts
import { formatPrice, formatPercentage, timeAgo } from "../utils/format";

describe("formatPrice", () => {
  it("formats large prices with commas", () => {
    expect(formatPrice(67432.1)).toBe("$67,432.10");
  });
  it("formats small prices with more decimals", () => {
    expect(formatPrice(0.0034)).toBe("$0.0034");
  });
  it("splits price into integer and decimal parts", () => {
    expect(formatPrice(67432.1, { split: true })).toEqual({
      integer: "$67,432",
      decimal: ".10",
    });
  });
});

describe("formatPercentage", () => {
  it("formats positive with + prefix", () => {
    expect(formatPercentage(2.4)).toBe("+2.40%");
  });
  it("formats negative", () => {
    expect(formatPercentage(-1.1)).toBe("-1.10%");
  });
});

describe("timeAgo", () => {
  it("formats minutes ago", () => {
    const twoMinAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    expect(timeAgo(twoMinAgo)).toBe("2m ago");
  });
  it("formats hours ago", () => {
    const threeHrAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
    expect(timeAgo(threeHrAgo)).toBe("3h ago");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx jest src/__tests__/format.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement format utilities**

```ts
// src/utils/format.ts

interface SplitPrice {
  integer: string;
  decimal: string;
}

export function addCommas(n: string): string {
  const parts = n.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts.join(".");
}

export function formatPrice(
  value: number,
  options?: { split: boolean }
): string | SplitPrice {
  let formatted: string;
  if (value >= 1) {
    formatted = "$" + addCommas(value.toFixed(2));
  } else {
    const decimals = value < 0.01 ? 4 : 2;
    formatted = "$" + value.toFixed(decimals);
  }

  if (options?.split) {
    const dotIndex = formatted.lastIndexOf(".");
    return {
      integer: formatted.slice(0, dotIndex),
      decimal: formatted.slice(dotIndex),
    };
  }
  return formatted;
}

export function formatPercentage(value: number): string {
  const prefix = value >= 0 ? "+" : "";
  return `${prefix}${value.toFixed(2)}%`;
}

export function timeAgo(isoDate: string): string {
  const now = Date.now();
  const then = new Date(isoDate).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}
```

```ts
// src/utils/constants.ts

export const API_BASE_URL = "https://api.cryptopulse.app";
export const USE_MOCK_DATA = true;
export const WS_URL = "wss://ws.cryptopulse.app";
export const STALE_DATA_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes
export const STALE_DATA_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx jest src/__tests__/format.test.ts
```

Expected: 5 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/ src/__tests__/format.test.ts
git commit -m "feat: add format utilities with tests and app constants"
```

---

## Chunk 2: Mock Data & API Layer

### Task 5: Create mock fixture data

**Files:**
- Create: `src/mocks/coins.json`
- Create: `src/mocks/predictions.json`
- Create: `src/mocks/sentiment.json`
- Create: `src/mocks/signals.json`
- Create: `src/mocks/arbitrage.json`
- Create: `src/mocks/history.ts`

- [ ] **Step 1: Create coin list fixture**

```json
// src/mocks/coins.json
{
  "coins": [
    {
      "id": "bitcoin",
      "name": "Bitcoin",
      "ticker": "BTC",
      "logoUrl": null,
      "price": 67432.10,
      "change24h": 2.40,
      "sparklineData": [65800, 65920, 66100, 66050, 66200, 66350, 66280, 66500, 66700, 66650, 66800, 66950, 67100, 67050, 67200, 67350, 67280, 67400, 67350, 67500, 67432]
    },
    {
      "id": "ethereum",
      "name": "Ethereum",
      "ticker": "ETH",
      "logoUrl": null,
      "price": 3521.87,
      "change24h": -1.10,
      "sparklineData": [3560, 3555, 3548, 3550, 3542, 3538, 3540, 3535, 3530, 3532, 3528, 3525, 3530, 3527, 3522, 3520, 3525, 3521, 3518, 3520, 3521]
    },
    {
      "id": "solana",
      "name": "Solana",
      "ticker": "SOL",
      "logoUrl": null,
      "price": 142.56,
      "change24h": 5.70,
      "sparklineData": [134, 135, 134.5, 136, 137, 136.5, 138, 139, 138.5, 140, 139.5, 141, 140, 141.5, 142, 141, 142.5, 141.8, 142.2, 142.8, 142.56]
    },
    {
      "id": "avalanche",
      "name": "Avalanche",
      "ticker": "AVAX",
      "logoUrl": null,
      "price": 38.92,
      "change24h": 1.20,
      "sparklineData": [38.4, 38.5, 38.3, 38.6, 38.5, 38.7, 38.4, 38.8, 38.6, 38.9, 38.7, 38.8, 38.6, 38.9, 39.0, 38.8, 39.1, 38.9, 39.0, 38.95, 38.92]
    },
    {
      "id": "chainlink",
      "name": "Chainlink",
      "ticker": "LINK",
      "logoUrl": null,
      "price": 18.34,
      "change24h": -0.80,
      "sparklineData": [18.5, 18.48, 18.52, 18.45, 18.42, 18.46, 18.40, 18.38, 18.42, 18.36, 18.40, 18.38, 18.35, 18.38, 18.36, 18.32, 18.36, 18.34, 18.32, 18.35, 18.34]
    },
    {
      "id": "uniswap",
      "name": "Uniswap",
      "ticker": "UNI",
      "logoUrl": null,
      "price": 11.28,
      "change24h": 3.40,
      "sparklineData": [10.9, 10.95, 10.88, 11.0, 10.95, 11.05, 11.0, 11.08, 11.02, 11.10, 11.05, 11.12, 11.08, 11.15, 11.10, 11.18, 11.15, 11.22, 11.20, 11.25, 11.28]
    }
  ]
}
```

- [ ] **Step 2: Create predictions fixture**

```json
// src/mocks/predictions.json
{
  "predictions": [
    { "coinId": "bitcoin", "ticker": "BTC", "price": 67432.10, "predicted24hChange": 2.4, "predicted7dChange": 8.0, "predicted30dChange": 12.5, "confidence": "high", "accuracy30d": 78.4, "target24h": 69050, "target7d": 72800 },
    { "coinId": "ethereum", "ticker": "ETH", "price": 3521.87, "predicted24hChange": -1.1, "predicted7dChange": 3.2, "predicted30dChange": 8.7, "confidence": "medium", "accuracy30d": 72.1, "target24h": 3483, "target7d": 3634 },
    { "coinId": "solana", "ticker": "SOL", "price": 142.56, "predicted24hChange": 5.7, "predicted7dChange": 12.3, "predicted30dChange": 18.0, "confidence": "high", "accuracy30d": 81.2, "target24h": 150.68, "target7d": 160.10 },
    { "coinId": "avalanche", "ticker": "AVAX", "price": 38.92, "predicted24hChange": 1.2, "predicted7dChange": 4.5, "predicted30dChange": 9.0, "confidence": "medium", "accuracy30d": 68.5, "target24h": 39.39, "target7d": 40.67 },
    { "coinId": "chainlink", "ticker": "LINK", "price": 18.34, "predicted24hChange": -0.8, "predicted7dChange": 2.1, "predicted30dChange": 5.3, "confidence": "low", "accuracy30d": 62.3, "target24h": 18.19, "target7d": 18.73 },
    { "coinId": "uniswap", "ticker": "UNI", "price": 11.28, "predicted24hChange": 3.4, "predicted7dChange": 7.8, "predicted30dChange": 14.2, "confidence": "high", "accuracy30d": 75.9, "target24h": 11.66, "target7d": 12.16 }
  ]
}
```

- [ ] **Step 3: Create sentiment, signals, and arbitrage fixtures**

```json
// src/mocks/sentiment.json
{
  "direction": "bullish",
  "positiveSignalPct": 73,
  "summary": "73% of signals positive today"
}
```

```json
// src/mocks/signals.json
{
  "signals": [
    { "id": "sig-1", "coinId": "solana", "ticker": "SOL", "price": 142.56, "direction": "buy", "indicators": [{ "name": "RSI", "value": "28.4" }, { "name": "MACD", "value": "Cross" }, { "name": "Vol", "value": "+43%" }], "triggeredAt": "2026-03-16T09:39:00Z" },
    { "id": "sig-2", "coinId": "ethereum", "ticker": "ETH", "price": 3521.87, "direction": "sell", "indicators": [{ "name": "RSI", "value": "74.2" }, { "name": "BB", "value": "Upper" }], "triggeredAt": "2026-03-16T09:23:00Z" },
    { "id": "sig-3", "coinId": "bitcoin", "ticker": "BTC", "price": 67432.10, "direction": "buy", "indicators": [{ "name": "EMA", "value": "Cross" }, { "name": "Vol", "value": "+28%" }], "triggeredAt": "2026-03-16T08:56:00Z" },
    { "id": "sig-4", "coinId": "chainlink", "ticker": "LINK", "price": 18.34, "direction": "buy", "indicators": [{ "name": "Support", "value": "Bounce" }, { "name": "RSI", "value": "32.1" }], "triggeredAt": "2026-03-16T08:41:00Z" },
    { "id": "sig-5", "coinId": "avalanche", "ticker": "AVAX", "price": 39.10, "direction": "sell", "indicators": [{ "name": "RSI", "value": "71.8" }, { "name": "EMA", "value": "Death Cross" }], "triggeredAt": "2026-03-16T07:15:00Z" },
    { "id": "sig-6", "coinId": "bitcoin", "ticker": "BTC", "price": 66200.00, "direction": "buy", "indicators": [{ "name": "MACD", "value": "Cross" }], "triggeredAt": "2026-03-14T14:00:00Z", "status": "past" },
    { "id": "sig-7", "coinId": "solana", "ticker": "SOL", "price": 135.20, "direction": "sell", "indicators": [{ "name": "BB", "value": "Upper" }, { "name": "Vol", "value": "-22%" }], "triggeredAt": "2026-03-13T10:30:00Z", "status": "past" }
  ],
  "nextCursor": null
}
```

```json
// src/mocks/arbitrage.json
{
  "opportunities": [
    { "id": "arb-1", "path": ["ETH", "USDC", "DAI", "ETH"], "hops": 3, "protocol": "Uniswap V2", "profitPct": 0.52, "profitUsd": 18.40, "gasUsd": 4.20, "inputAmount": "1.5", "inputToken": "ETH", "tvlUsd": 2400000 },
    { "id": "arb-2", "path": ["WBTC", "ETH", "USDT", "WBTC"], "hops": 3, "protocol": "Uniswap V2", "profitPct": 0.34, "profitUsd": 12.60, "gasUsd": 3.80, "inputAmount": "0.08", "inputToken": "WBTC", "tvlUsd": 5100000 },
    { "id": "arb-3", "path": ["LINK", "ETH", "LINK"], "hops": 2, "protocol": "Uniswap V2", "profitPct": 0.21, "profitUsd": 4.62, "gasUsd": 3.10, "inputAmount": "120", "inputToken": "LINK", "tvlUsd": 890000 },
    { "id": "arb-4", "path": ["UNI", "ETH", "USDC", "UNI"], "hops": 3, "protocol": "Uniswap V2", "profitPct": 0.18, "profitUsd": 3.20, "gasUsd": 2.90, "inputAmount": "85", "inputToken": "UNI", "tvlUsd": 1200000 }
  ]
}
```

- [ ] **Step 4: Create price history generator**

```ts
// src/mocks/history.ts

import { PriceHistoryPoint } from "../types";

export function generatePriceHistory(
  basePrice: number,
  points: number,
  trendPct: number
): PriceHistoryPoint[] {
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
    data.push({
      time: now - (points - i) * interval,
      value: Math.round(price * 100) / 100,
    });
  }
  return data;
}
```

- [ ] **Step 5: Commit**

```bash
git add src/mocks/
git commit -m "feat: add mock fixture data for all API endpoints"
```

### Task 6: Create API service layer

**Files:**
- Create: `src/services/api.ts`

- [ ] **Step 1: Create API service with mock/real switching**

```ts
// src/services/api.ts

import { USE_MOCK_DATA, API_BASE_URL } from "../utils/constants";
import type {
  Coin,
  CoinDetail,
  Prediction,
  Sentiment,
  Signal,
  SignalResponse,
  ArbitrageOpportunity,
  PriceHistoryPoint,
  TimeRange,
  SignalFilter,
} from "../types";

import coinsData from "../mocks/coins.json";
import predictionsData from "../mocks/predictions.json";
import sentimentData from "../mocks/sentiment.json";
import signalsData from "../mocks/signals.json";
import arbitrageData from "../mocks/arbitrage.json";
import { generatePriceHistory } from "../mocks/history";

// Simulate network delay for mock data
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  async getCoins(): Promise<Coin[]> {
    if (USE_MOCK_DATA) {
      await delay(300);
      return coinsData.coins as Coin[];
    }
    const data = await fetchJson<{ coins: Coin[] }>("/api/coins");
    return data.coins;
  },

  async getCoinDetail(id: string): Promise<CoinDetail> {
    if (USE_MOCK_DATA) {
      await delay(200);
      const coin = coinsData.coins.find((c) => c.id === id);
      if (!coin) throw new Error("Coin not found");
      const prediction = predictionsData.predictions.find(
        (p) => p.coinId === id
      );
      const signals = signalsData.signals.filter((s) => s.coinId === id);
      return {
        ...coin,
        changeDollar24h: coin.price * (coin.change24h / 100),
        prediction: prediction || null,
        signals,
      } as CoinDetail;
    }
    return fetchJson<CoinDetail>(`/api/coins/${id}`);
  },

  async getPriceHistory(
    coinId: string,
    range: TimeRange
  ): Promise<PriceHistoryPoint[]> {
    if (USE_MOCK_DATA) {
      await delay(200);
      const coin = coinsData.coins.find((c) => c.id === coinId);
      const basePrice = coin?.price ?? 100;
      const pointsMap: Record<TimeRange, number> = {
        "1h": 60,
        "1d": 288,
        "1w": 168,
        "1m": 720,
        "1y": 365,
        all: 730,
      };
      return generatePriceHistory(
        basePrice,
        pointsMap[range],
        coin?.change24h ?? 0
      );
    }
    const data = await fetchJson<{ data: PriceHistoryPoint[] }>(
      `/api/coins/${coinId}/history?range=${range}`
    );
    return data.data;
  },

  async getSentiment(): Promise<Sentiment> {
    if (USE_MOCK_DATA) {
      await delay(150);
      return sentimentData as Sentiment;
    }
    return fetchJson<Sentiment>("/api/sentiment");
  },

  async getPredictions(): Promise<Prediction[]> {
    if (USE_MOCK_DATA) {
      await delay(200);
      return predictionsData.predictions as Prediction[];
    }
    const data = await fetchJson<{ predictions: Prediction[] }>(
      "/api/predictions"
    );
    return data.predictions;
  },

  async getSignals(filter: SignalFilter = "all"): Promise<SignalResponse> {
    if (USE_MOCK_DATA) {
      await delay(250);
      let filtered = signalsData.signals as Signal[];
      if (filter === "buy")
        filtered = filtered.filter((s) => s.direction === "buy" && s.status !== "past");
      else if (filter === "sell")
        filtered = filtered.filter((s) => s.direction === "sell" && s.status !== "past");
      else if (filter === "past")
        filtered = filtered.filter((s) => s.status === "past");
      else
        filtered = filtered.filter((s) => s.status !== "past");
      return { signals: filtered, nextCursor: null };
    }
    return fetchJson<SignalResponse>(`/api/signals?filter=${filter}`);
  },

  async getArbitrage(): Promise<ArbitrageOpportunity[]> {
    if (USE_MOCK_DATA) {
      await delay(200);
      return arbitrageData.opportunities as ArbitrageOpportunity[];
    }
    const data = await fetchJson<{ opportunities: ArbitrageOpportunity[] }>(
      "/api/arbitrage"
    );
    return data.opportunities;
  },
};
```

- [ ] **Step 2: Commit**

```bash
git add src/services/api.ts
git commit -m "feat: add API service layer with mock/real data switching"
```

### Task 7: Create Zustand stores

**Files:**
- Create: `src/stores/coinStore.ts`
- Create: `src/stores/predictionStore.ts`
- Create: `src/stores/signalStore.ts`
- Create: `src/stores/arbitrageStore.ts`
- Create: `src/stores/settingsStore.ts`

- [ ] **Step 1: Create coin store**

```ts
// src/stores/coinStore.ts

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
  coins: [],
  selectedCoin: null,
  priceHistory: [],
  selectedRange: "1d",
  loading: false,
  error: null,
  searchQuery: "",
  activeFilter: "All",

  fetchCoins: async () => {
    set({ loading: true, error: null });
    try {
      const coins = await api.getCoins();
      set({ coins, loading: false });
    } catch (e) {
      set({ error: "Failed to load coins", loading: false });
    }
  },

  fetchCoinDetail: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const detail = await api.getCoinDetail(id);
      set({ selectedCoin: detail, loading: false });
    } catch (e) {
      set({ error: "Failed to load coin detail", loading: false });
    }
  },

  fetchPriceHistory: async (coinId: string, range: TimeRange) => {
    set({ selectedRange: range });
    try {
      const history = await api.getPriceHistory(coinId, range);
      set({ priceHistory: history });
    } catch (e) {
      // Keep previous data on error
    }
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setActiveFilter: (filter: string) => set({ activeFilter: filter }),
}));
```

- [ ] **Step 2: Create prediction store**

```ts
// src/stores/predictionStore.ts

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
  predictions: [],
  sentiment: null,
  loading: false,
  error: null,

  fetchPredictions: async () => {
    set({ loading: true, error: null });
    try {
      const predictions = await api.getPredictions();
      set({ predictions, loading: false });
    } catch (e) {
      set({ error: "Failed to load predictions", loading: false });
    }
  },

  fetchSentiment: async () => {
    try {
      const sentiment = await api.getSentiment();
      set({ sentiment });
    } catch (e) {
      // Non-critical, don't set error state
    }
  },
}));
```

- [ ] **Step 3: Create signal store**

```ts
// src/stores/signalStore.ts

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
  signals: [],
  filter: "all",
  loading: false,
  error: null,

  fetchSignals: async (filter?: SignalFilter) => {
    const activeFilter = filter ?? get().filter;
    set({ loading: true, error: null, filter: activeFilter });
    try {
      const response = await api.getSignals(activeFilter);
      set({ signals: response.signals, loading: false });
    } catch (e) {
      set({ error: "Failed to load signals", loading: false });
    }
  },

  setFilter: (filter: SignalFilter) => {
    set({ filter });
    get().fetchSignals(filter);
  },
}));
```

- [ ] **Step 4: Create arbitrage store**

```ts
// src/stores/arbitrageStore.ts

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
  opportunities: [],
  filter: "all",
  loading: false,
  error: null,
  lastUpdated: null,
  isConnected: true,

  fetchOpportunities: async () => {
    set({ loading: true, error: null });
    try {
      const opportunities = await api.getArbitrage();
      set({ opportunities, loading: false, lastUpdated: Date.now() });
    } catch (e) {
      set({ error: "Failed to load arbitrage", loading: false });
    }
  },

  setFilter: (filter: ArbitrageFilter) => set({ filter }),
  setConnected: (connected: boolean) => set({ isConnected: connected }),
}));
```

- [ ] **Step 5: Create settings store with MMKV persistence**

```ts
// src/stores/settingsStore.ts

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MMKV } from "react-native-mmkv";
import type { NotificationSettings } from "../types";

const storage = new MMKV();

const mmkvStorage = {
  getItem: (name: string) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  setItem: (name: string, value: string) => {
    storage.set(name, value);
  },
  removeItem: (name: string) => {
    storage.delete(name);
  },
};

interface SettingsState {
  notifications: NotificationSettings;
  watchlist: string[]; // coin IDs
  setNotificationSetting: <K extends keyof NotificationSettings>(
    key: K,
    value: NotificationSettings[K]
  ) => void;
  addToWatchlist: (coinId: string) => void;
  removeFromWatchlist: (coinId: string) => void;
  isWatchlisted: (coinId: string) => boolean;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      notifications: {
        signalAlerts: true,
        buySignals: true,
        sellSignals: true,
        arbitrageAlerts: true,
        minProfitThreshold: 0.002,
        predictionChanges: false,
      },
      watchlist: [],

      setNotificationSetting: (key, value) =>
        set((state) => ({
          notifications: { ...state.notifications, [key]: value },
        })),

      addToWatchlist: (coinId: string) =>
        set((state) => ({
          watchlist: state.watchlist.includes(coinId)
            ? state.watchlist
            : [...state.watchlist, coinId],
        })),

      removeFromWatchlist: (coinId: string) =>
        set((state) => ({
          watchlist: state.watchlist.filter((id) => id !== coinId),
        })),

      isWatchlisted: (coinId: string) => get().watchlist.includes(coinId),
    }),
    {
      name: "cryptopulse-settings",
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
```

- [ ] **Step 6: Commit**

```bash
git add src/stores/
git commit -m "feat: add Zustand stores for coins, predictions, signals, arbitrage, settings"
```

---

## Chunk 3: Shared Components

### Task 8: Create CoinIcon component

**Files:**
- Create: `src/components/CoinIcon.tsx`

- [ ] **Step 1: Create CoinIcon**

```tsx
// src/components/CoinIcon.tsx

import React from "react";
import { View, Text } from "react-native";
import { coinBrands } from "../theme/tokens";

interface CoinIconProps {
  ticker: string;
  size?: number;
}

export function CoinIcon({ ticker, size = 40 }: CoinIconProps) {
  const brand = coinBrands[ticker];
  const bgColor = brand?.bg ?? "#1c2438";
  const textColor = brand?.color ?? "#ffffff";
  const fontSize = size * 0.4;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bgColor,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          fontSize,
          fontWeight: "700",
          color: textColor,
        }}
      >
        {ticker.slice(0, 2)}
      </Text>
    </View>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/CoinIcon.tsx
git commit -m "feat: add CoinIcon component with brand color fallback"
```

### Task 9: Create SectionHeader component

**Files:**
- Create: `src/components/SectionHeader.tsx`

- [ ] **Step 1: Create SectionHeader**

```tsx
// src/components/SectionHeader.tsx

import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors, typography } from "../theme/tokens";

interface SectionHeaderProps {
  title: string;
  onSeeAll?: () => void;
}

export function SectionHeader({ title, onSeeAll }: SectionHeaderProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
      }}
    >
      <Text style={typography.sectionLabel}>{title}</Text>
      {onSeeAll && (
        <Pressable onPress={onSeeAll}>
          <Text style={{ fontSize: 13, color: colors.textMuted }}>See all</Text>
        </Pressable>
      )}
    </View>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/SectionHeader.tsx
git commit -m "feat: add SectionHeader component"
```

### Task 10: Create EmptyState and ErrorState components

**Files:**
- Create: `src/components/EmptyState.tsx`
- Create: `src/components/ErrorState.tsx`
- Create: `src/components/ConnectionBanner.tsx`

- [ ] **Step 1: Create EmptyState**

```tsx
// src/components/EmptyState.tsx

import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors } from "../theme/tokens";

interface EmptyStateProps {
  icon?: React.ReactNode;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 80,
      }}
    >
      {icon && <View style={{ marginBottom: 16 }}>{icon}</View>}
      <Text
        style={{ fontSize: 15, color: colors.textMuted, marginBottom: 16 }}
      >
        {message}
      </Text>
      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          style={{
            paddingHorizontal: 20,
            paddingVertical: 10,
            backgroundColor: colors.surfaceElevated,
            borderRadius: 10,
          }}
        >
          <Text style={{ fontSize: 14, color: colors.textPrimary, fontWeight: "600" }}>
            {actionLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
```

- [ ] **Step 2: Create ErrorState**

```tsx
// src/components/ErrorState.tsx

import React from "react";
import { View, Text, Pressable } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";
import { colors } from "../theme/tokens";

function ErrorIcon() {
  return (
    <Svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={colors.textMuted} strokeWidth={2}>
      <Circle cx="12" cy="12" r="10" />
      <Line x1="12" y1="8" x2="12" y2="12" />
      <Line x1="12" y1="16" x2="12.01" y2="16" />
    </Svg>
  );
}

interface ErrorStateProps {
  onRetry: () => void;
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 80,
      }}
    >
      <View style={{ marginBottom: 16 }}>
        <ErrorIcon />
      </View>
      <Text
        style={{ fontSize: 15, color: colors.textMuted, marginBottom: 16 }}
      >
        Something went wrong
      </Text>
      <Pressable
        onPress={onRetry}
        style={{
          paddingHorizontal: 20,
          paddingVertical: 10,
          backgroundColor: colors.surfaceElevated,
          borderRadius: 10,
        }}
      >
        <Text style={{ fontSize: 14, color: colors.textPrimary, fontWeight: "600" }}>
          Try Again
        </Text>
      </Pressable>
    </View>
  );
}
```

- [ ] **Step 3: Create ConnectionBanner**

```tsx
// src/components/ConnectionBanner.tsx

import React from "react";
import { View, Text } from "react-native";
import { colors } from "../theme/tokens";

interface ConnectionBannerProps {
  visible: boolean;
}

export function ConnectionBanner({ visible }: ConnectionBannerProps) {
  if (!visible) return null;

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        paddingVertical: 8,
        paddingHorizontal: 16,
        alignItems: "center",
      }}
    >
      <Text style={{ fontSize: 13, color: colors.textMuted }}>
        Reconnecting...
      </Text>
    </View>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/EmptyState.tsx src/components/ErrorState.tsx src/components/ConnectionBanner.tsx
git commit -m "feat: add EmptyState, ErrorState, and ConnectionBanner components"
```

### Task 11: Create list row components

**Files:**
- Create: `src/components/CoinRow.tsx`
- Create: `src/components/SignalRow.tsx`
- Create: `src/components/ArbitrageRow.tsx`

- [ ] **Step 1: Create CoinRow**

```tsx
// src/components/CoinRow.tsx

import React from "react";
import { View, Text, Pressable } from "react-native";
import { LineChart } from "react-native-wagmi-charts";
import { CoinIcon } from "./CoinIcon";
import { colors, typography } from "../theme/tokens";
import { formatPercentage } from "../utils/format";
import type { Coin } from "../types";

interface CoinRowProps {
  coin: Coin;
  onPress: () => void;
}

export function CoinRow({ coin, onPress }: CoinRowProps) {
  const isPositive = coin.change24h >= 0;
  const sparkData = coin.sparklineData.map((value, index) => ({
    timestamp: index,
    value,
  }));

  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
      }}
    >
      <CoinIcon ticker={coin.ticker} size={40} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={typography.rowTitle}>{coin.name}</Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>{coin.ticker}</Text>
      </View>
      <View style={{ width: 90, height: 36, marginRight: 12 }}>
        <LineChart.Provider data={sparkData}>
          <LineChart width={90} height={36}>
            <LineChart.Path
              color={isPositive ? colors.positive : colors.negative}
              width={1.5}
            />
          </LineChart>
        </LineChart.Provider>
      </View>
      <View style={{ alignItems: "flex-end", width: 85 }}>
        <Text style={{ fontSize: 15, fontWeight: "600", color: colors.textPrimary }}>
          ${coin.price >= 1 ? coin.price.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : coin.price.toFixed(4)}
        </Text>
        <Text
          style={{
            fontSize: 13,
            fontWeight: "500",
            color: isPositive ? colors.positive : colors.negative,
          }}
        >
          {formatPercentage(coin.change24h)}
        </Text>
      </View>
    </Pressable>
  );
}
```

- [ ] **Step 2: Create SignalRow**

```tsx
// src/components/SignalRow.tsx

import React from "react";
import { View, Text, Pressable } from "react-native";
import { CoinIcon } from "./CoinIcon";
import { colors, typography } from "../theme/tokens";
import { timeAgo } from "../utils/format";
import type { Signal } from "../types";

interface SignalRowProps {
  signal: Signal;
  onPress?: () => void;
}

export function SignalRow({ signal, onPress }: SignalRowProps) {
  const isBuy = signal.direction === "buy";

  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <CoinIcon ticker={signal.ticker} size={40} />
          <View>
            <Text style={typography.rowTitle}>
              {signal.ticker} / USDT
            </Text>
            <Text style={{ fontSize: 13, color: colors.textMuted }}>
              ${signal.price.toLocaleString("en-US")}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: isBuy ? colors.positive : colors.negative,
            }}
          >
            {isBuy ? "Buy" : "Sell"}
          </Text>
          <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 1 }}>
            {timeAgo(signal.triggeredAt)}
          </Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          gap: 6,
          paddingLeft: 52,
          flexWrap: "wrap",
        }}
      >
        {signal.indicators.map((ind) => (
          <View
            key={ind.name}
            style={{
              backgroundColor: colors.surface,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 4,
            }}
          >
            <Text style={{ fontSize: 11, color: colors.textMuted }}>
              {ind.name} {ind.value}
            </Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}
```

- [ ] **Step 3: Create ArbitrageRow**

```tsx
// src/components/ArbitrageRow.tsx

import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors, typography } from "../theme/tokens";
import type { ArbitrageOpportunity } from "../types";

interface ArbitrageRowProps {
  opportunity: ArbitrageOpportunity;
  onPress?: () => void;
}

export function ArbitrageRow({ opportunity, onPress }: ArbitrageRowProps) {
  const pathStr = opportunity.path.join(" → ");
  const tvlStr =
    opportunity.tvlUsd >= 1_000_000
      ? `$${(opportunity.tvlUsd / 1_000_000).toFixed(1)}M`
      : `$${(opportunity.tvlUsd / 1_000).toFixed(0)}K`;

  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 10,
        }}
      >
        <View>
          <Text style={typography.rowTitle}>{pathStr}</Text>
          <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
            {opportunity.hops}-hop · {opportunity.protocol}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: colors.positive,
            }}
          >
            +{opportunity.profitPct.toFixed(2)}%
          </Text>
          <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 1 }}>
            ${opportunity.profitUsd.toFixed(2)} net
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 20 }}>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>
          Input{" "}
          <Text style={{ color: colors.textSecondary }}>
            {opportunity.inputAmount} {opportunity.inputToken}
          </Text>
        </Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>
          Gas{" "}
          <Text style={{ color: colors.textSecondary }}>
            ${opportunity.gasUsd.toFixed(2)}
          </Text>
        </Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>
          TVL{" "}
          <Text style={{ color: colors.textSecondary }}>{tvlStr}</Text>
        </Text>
      </View>
    </Pressable>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/CoinRow.tsx src/components/SignalRow.tsx src/components/ArbitrageRow.tsx
git commit -m "feat: add CoinRow, SignalRow, and ArbitrageRow list components"
```

### Task 12: Create filter/control components

**Files:**
- Create: `src/components/FilterChips.tsx`
- Create: `src/components/SegmentedControl.tsx`
- Create: `src/components/TimePills.tsx`

- [ ] **Step 1: Create FilterChips**

```tsx
// src/components/FilterChips.tsx

import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { colors } from "../theme/tokens";

interface FilterChipsProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
}

export function FilterChips({ options, selected, onSelect }: FilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginBottom: 20 }}
      contentContainerStyle={{ gap: 8 }}
    >
      {options.map((option) => {
        const isActive = option === selected;
        return (
          <Pressable key={option} onPress={() => onSelect(option)}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: isActive ? "600" : "400",
                color: isActive ? colors.textPrimary : colors.textMuted,
                paddingVertical: 6,
                paddingHorizontal: 16,
                borderRadius: 20,
                backgroundColor: isActive ? colors.surfaceElevated : "transparent",
                overflow: "hidden",
              }}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
```

- [ ] **Step 2: Create SegmentedControl**

```tsx
// src/components/SegmentedControl.tsx

import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors } from "../theme/tokens";

interface SegmentedControlProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
}

export function SegmentedControl({
  options,
  selected,
  onSelect,
}: SegmentedControlProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: colors.surface,
        borderRadius: 10,
        padding: 2,
        marginBottom: 20,
      }}
    >
      {options.map((option) => {
        const isActive = option === selected;
        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            style={{
              flex: 1,
              paddingVertical: 8,
              borderRadius: 8,
              backgroundColor: isActive ? colors.surfaceElevated : "transparent",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: isActive ? "600" : "400",
                color: isActive ? colors.textPrimary : colors.textMuted,
              }}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
```

- [ ] **Step 3: Create TimePills**

```tsx
// src/components/TimePills.tsx

import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors } from "../theme/tokens";
import type { TimeRange } from "../types";

const TIME_OPTIONS: { label: string; value: TimeRange }[] = [
  { label: "1H", value: "1h" },
  { label: "1D", value: "1d" },
  { label: "1W", value: "1w" },
  { label: "1M", value: "1m" },
  { label: "1Y", value: "1y" },
  { label: "All", value: "all" },
];

interface TimePillsProps {
  selected: TimeRange;
  onSelect: (range: TimeRange) => void;
}

export function TimePills({ selected, onSelect }: TimePillsProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "center",
        gap: 4,
        marginBottom: 20,
      }}
    >
      {TIME_OPTIONS.map(({ label, value }) => {
        const isActive = value === selected;
        return (
          <Pressable
            key={value}
            onPress={() => onSelect(value)}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderRadius: 8,
              backgroundColor: isActive ? colors.surfaceElevated : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: isActive ? "600" : "400",
                color: isActive ? colors.textPrimary : colors.textMuted,
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/FilterChips.tsx src/components/SegmentedControl.tsx src/components/TimePills.tsx
git commit -m "feat: add FilterChips, SegmentedControl, and TimePills components"
```

---

## Chunk 4: Screens & Navigation

### Task 13: Create Dashboard screen

**Files:**
- Create: `src/screens/DashboardScreen.tsx`

- [ ] **Step 1: Create DashboardScreen**

```tsx
// src/screens/DashboardScreen.tsx

import React, { useEffect } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path, Circle as SvgCircle } from "react-native-svg";
import { SectionHeader } from "../components/SectionHeader";
import { CoinIcon } from "../components/CoinIcon";
import { SignalRow } from "../components/SignalRow";
import { ArbitrageRow } from "../components/ArbitrageRow";
import { ErrorState } from "../components/ErrorState";
import { usePredictionStore } from "../stores/predictionStore";
import { useSignalStore } from "../stores/signalStore";
import { useArbitrageStore } from "../stores/arbitrageStore";
import { colors, typography } from "../theme/tokens";
import { formatPercentage } from "../utils/format";

export function DashboardScreen() {
  const { predictions, sentiment, fetchPredictions, fetchSentiment, loading, error } =
    usePredictionStore();
  const { signals, fetchSignals } = useSignalStore();
  const { opportunities, fetchOpportunities } = useArbitrageStore();
  const navigation = useNavigation<any>();

  const loadAll = () => {
    fetchSentiment();
    fetchPredictions();
    fetchSignals();
    fetchOpportunities();
  };

  useEffect(() => {
    loadAll();
  }, []);

  if (error) return <ErrorState onRetry={loadAll} />;

  const topPredictions = predictions.slice(0, 3);
  const latestSignal = signals[0];
  const topArbitrage = opportunities[0];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1, paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadAll} />
        }
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <View>
            <Text style={{ fontSize: 13, color: colors.textMuted, fontWeight: "500" }}>
              Good morning
            </Text>
            <Text style={typography.largeTitle}>Dashboard</Text>
          </View>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: colors.surface,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.textMuted} strokeWidth={2}>
              <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <Path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </Svg>
          </View>
        </View>

        {/* Sentiment */}
        {sentiment && (
          <View
            style={{
              paddingBottom: 20,
              marginBottom: 20,
              borderBottomWidth: 1,
              borderBottomColor: colors.divider,
            }}
          >
            <Text style={typography.sectionLabel}>Market Sentiment</Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                gap: 8,
                marginTop: 6,
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "700",
                  color:
                    sentiment.direction === "bullish"
                      ? colors.positive
                      : sentiment.direction === "bearish"
                        ? colors.negative
                        : colors.textPrimary,
                  textTransform: "capitalize",
                }}
              >
                {sentiment.direction}
              </Text>
              <Text style={{ fontSize: 13, color: colors.textMuted }}>
                {sentiment.summary}
              </Text>
            </View>
          </View>
        )}

        {/* Predictions */}
        <View style={{ marginBottom: 20 }}>
          <SectionHeader
            title="Predictions"
            onSeeAll={() => navigation.navigate("Markets")}
          />
          {topPredictions.map((pred) => {
            const isPositive = pred.predicted24hChange >= 0;
            return (
              <View
                key={pred.coinId}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingVertical: 14,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.divider,
                }}
              >
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
                >
                  <CoinIcon ticker={pred.ticker} size={36} />
                  <View>
                    <Text style={typography.rowTitle}>{pred.ticker}</Text>
                    <Text style={{ fontSize: 12, color: colors.textMuted }}>
                      ${pred.price.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                    </Text>
                  </View>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "600",
                      color: isPositive ? colors.positive : colors.negative,
                    }}
                  >
                    {formatPercentage(pred.predicted24hChange)}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>
                    24h · {pred.confidence.charAt(0).toUpperCase() + pred.confidence.slice(1)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Signals */}
        <View style={{ marginBottom: 20 }}>
          <SectionHeader
            title="Signals"
            onSeeAll={() => navigation.navigate("Signals")}
          />
          {latestSignal && <SignalRow signal={latestSignal} />}
        </View>

        {/* Arbitrage */}
        <View style={{ marginBottom: 40 }}>
          <SectionHeader
            title="Arbitrage"
            onSeeAll={() => navigation.navigate("Arbitrage")}
          />
          {topArbitrage && <ArbitrageRow opportunity={topArbitrage} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/DashboardScreen.tsx
git commit -m "feat: add Dashboard screen with sentiment, predictions, signals, arbitrage"
```

### Task 14: Create Markets screen

**Files:**
- Create: `src/screens/MarketsScreen.tsx`

- [ ] **Step 1: Create MarketsScreen**

```tsx
// src/screens/MarketsScreen.tsx

import React, { useEffect } from "react";
import { View, Text, TextInput, FlatList, RefreshControl } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CoinRow } from "../components/CoinRow";
import { FilterChips } from "../components/FilterChips";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { useCoinStore } from "../stores/coinStore";
import { useSettingsStore } from "../stores/settingsStore";
import { colors, typography } from "../theme/tokens";
import type { Coin } from "../types";

const FILTERS = ["All", "Watchlist", "Gainers", "Losers"];

export function MarketsScreen() {
  const {
    coins,
    loading,
    error,
    searchQuery,
    activeFilter,
    fetchCoins,
    setSearchQuery,
    setActiveFilter,
  } = useCoinStore();
  const { watchlist } = useSettingsStore();
  const navigation = useNavigation<any>();

  useEffect(() => {
    fetchCoins();
  }, []);

  let filtered: Coin[] = coins;

  // Apply filter
  if (activeFilter === "Watchlist") {
    filtered = filtered.filter((c) => watchlist.includes(c.id));
  } else if (activeFilter === "Gainers") {
    filtered = filtered.filter((c) => c.change24h > 0).sort((a, b) => b.change24h - a.change24h);
  } else if (activeFilter === "Losers") {
    filtered = filtered.filter((c) => c.change24h < 0).sort((a, b) => a.change24h - b.change24h);
  }

  // Apply search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.ticker.toLowerCase().includes(q)
    );
  }

  if (error) return <ErrorState onRetry={fetchCoins} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: 16 }}>
        <Text style={{ ...typography.largeTitle, marginBottom: 18 }}>Markets</Text>

        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search coins"
          placeholderTextColor={colors.textMuted}
          style={{
            backgroundColor: colors.surface,
            borderRadius: 10,
            padding: 10,
            paddingLeft: 14,
            fontSize: 14,
            color: colors.textPrimary,
            marginBottom: 18,
          }}
        />

        <FilterChips
          options={FILTERS}
          selected={activeFilter}
          onSelect={setActiveFilter}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchCoins} />
        }
        renderItem={({ item }) => (
          <CoinRow
            coin={item}
            onPress={() => navigation.navigate("CoinDetail", { coinId: item.id })}
          />
        )}
        ListEmptyComponent={
          activeFilter === "Watchlist" ? (
            <EmptyState
              message="Add coins to your watchlist"
              actionLabel="Browse Markets"
              onAction={() => setActiveFilter("All")}
            />
          ) : searchQuery ? (
            <EmptyState message="No coins match your search" />
          ) : null
        }
      />
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/MarketsScreen.tsx
git commit -m "feat: add Markets screen with search, filters, and coin list"
```

### Task 15: Create Coin Detail screen

**Files:**
- Create: `src/screens/CoinDetailScreen.tsx`

- [ ] **Step 1: Create CoinDetailScreen**

```tsx
// src/screens/CoinDetailScreen.tsx

import React, { useEffect } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LineChart } from "react-native-wagmi-charts";
import Svg, { Polyline } from "react-native-svg";
import { CoinIcon } from "../components/CoinIcon";
import { TimePills } from "../components/TimePills";
import { SignalRow } from "../components/SignalRow";
import { ErrorState } from "../components/ErrorState";
import { useCoinStore } from "../stores/coinStore";
import { colors, typography } from "../theme/tokens";
import { formatPrice, formatPercentage, addCommas } from "../utils/format";

export function CoinDetailScreen() {
  const route = useRoute<any>();
  const { coinId } = route.params;
  const {
    selectedCoin,
    priceHistory,
    selectedRange,
    loading,
    error,
    fetchCoinDetail,
    fetchPriceHistory,
  } = useCoinStore();

  useEffect(() => {
    fetchCoinDetail(coinId);
    fetchPriceHistory(coinId, "1d");
  }, [coinId]);

  if (error) return <ErrorState onRetry={() => fetchCoinDetail(coinId)} />;
  if (!selectedCoin) return null;

  const navigation = useNavigation();
  const coin = selectedCoin;
  const isPositive = coin.change24h >= 0;
  const priceParts = formatPrice(coin.price, { split: true }) as {
    integer: string;
    decimal: string;
  };

  const chartData = priceHistory.map((p) => ({
    timestamp: p.time * 1000,
    value: p.value,
  }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, paddingHorizontal: 16 }}>
        {/* Header with back button */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <Pressable onPress={() => navigation.goBack()}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.textMuted} strokeWidth={2}>
              <Polyline points="15 18 9 12 15 6" />
            </Svg>
          </Pressable>
          <CoinIcon ticker={coin.ticker} size={32} />
          <View>
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.textPrimary }}>
              {coin.name}
            </Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>{coin.ticker}</Text>
          </View>
        </View>

        {/* Price */}
        <View style={{ marginBottom: 2 }}>
          <Text>
            <Text style={typography.priceLarge}>{priceParts.integer}</Text>
            <Text style={{ fontSize: 18, fontWeight: "400", color: colors.textMuted }}>
              {priceParts.decimal}
            </Text>
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 20,
          }}
        >
          <Text
            style={{
              color: isPositive ? colors.positive : colors.negative,
              fontSize: 14,
              fontWeight: "600",
            }}
          >
            {isPositive ? "+" : ""}${Math.abs(coin.changeDollar24h).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({formatPercentage(coin.change24h)})
          </Text>
          <Text style={{ fontSize: 12, color: colors.textMuted }}>today</Text>
        </View>

        {/* Chart */}
        {chartData.length > 0 && (
          <View style={{ marginBottom: 8 }}>
            <LineChart.Provider data={chartData}>
              <LineChart height={200}>
                <LineChart.Path
                  color={isPositive ? colors.positive : colors.negative}
                  width={2}
                >
                  <LineChart.Gradient />
                </LineChart.Path>
                <LineChart.CursorCrosshair color={colors.textMuted}>
                  <LineChart.Tooltip />
                </LineChart.CursorCrosshair>
              </LineChart>
            </LineChart.Provider>
          </View>
        )}

        <TimePills
          selected={selectedRange}
          onSelect={(range) => fetchPriceHistory(coinId, range)}
        />

        {/* Prediction */}
        {coin.prediction && (
          <View
            style={{
              paddingVertical: 16,
              borderTopWidth: 1,
              borderTopColor: colors.divider,
            }}
          >
            <Text style={{ ...typography.sectionLabel, marginBottom: 12 }}>
              Prediction
            </Text>
            <View style={{ flexDirection: "row", gap: 24 }}>
              <View>
                <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: 2 }}>
                  24h target
                </Text>
                <Text style={{ fontSize: 20, fontWeight: "700", color: coin.prediction.target24h >= coin.price ? colors.positive : colors.negative }}>
                  ${addCommas(coin.prediction.target24h.toFixed(0))}
                </Text>
              </View>
              <View>
                <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: 2 }}>
                  7d target
                </Text>
                <Text style={{ fontSize: 20, fontWeight: "700", color: coin.prediction.target7d >= coin.price ? colors.positive : colors.negative }}>
                  ${addCommas(coin.prediction.target7d.toFixed(0))}
                </Text>
              </View>
              <View>
                <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: 2 }}>
                  Accuracy
                </Text>
                <Text style={{ fontSize: 20, fontWeight: "700", color: colors.textPrimary }}>
                  {coin.prediction.accuracy30d}%
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Signals */}
        {coin.signals.length > 0 && (
          <View
            style={{
              paddingVertical: 16,
              borderTopWidth: 1,
              borderTopColor: colors.divider,
              marginBottom: 40,
            }}
          >
            <Text style={{ ...typography.sectionLabel, marginBottom: 12 }}>
              Active Signals
            </Text>
            {coin.signals.map((signal) => (
              <SignalRow key={signal.id} signal={signal} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/CoinDetailScreen.tsx
git commit -m "feat: add Coin Detail screen with chart, prediction, and signals"
```

### Task 16: Create Signals screen

**Files:**
- Create: `src/screens/SignalsScreen.tsx`

- [ ] **Step 1: Create SignalsScreen**

```tsx
// src/screens/SignalsScreen.tsx

import React, { useEffect } from "react";
import { View, Text, FlatList, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SegmentedControl } from "../components/SegmentedControl";
import { SignalRow } from "../components/SignalRow";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { useSignalStore } from "../stores/signalStore";
import { colors, typography } from "../theme/tokens";
import type { SignalFilter } from "../types";

const FILTER_MAP: Record<string, SignalFilter> = {
  Active: "all",
  Buy: "buy",
  Sell: "sell",
  Past: "past",
};
const FILTER_OPTIONS = Object.keys(FILTER_MAP);

export function SignalsScreen() {
  const { signals, filter, loading, error, fetchSignals, setFilter } =
    useSignalStore();

  useEffect(() => {
    fetchSignals();
  }, []);

  const selectedLabel =
    FILTER_OPTIONS.find((k) => FILTER_MAP[k] === filter) ?? "Active";

  if (error) return <ErrorState onRetry={() => fetchSignals()} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: 16 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <Text style={typography.largeTitle}>Signals</Text>
        </View>

        <SegmentedControl
          options={FILTER_OPTIONS}
          selected={selectedLabel}
          onSelect={(label) => setFilter(FILTER_MAP[label])}
        />
      </View>

      <FlatList
        data={signals}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={() => fetchSignals()} />
        }
        renderItem={({ item }) => <SignalRow signal={item} />}
        ListEmptyComponent={
          <EmptyState message="No active signals right now" />
        }
      />
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/SignalsScreen.tsx
git commit -m "feat: add Signals screen with segmented filter"
```

### Task 17: Create Arbitrage screen

**Files:**
- Create: `src/screens/ArbitrageScreen.tsx`

- [ ] **Step 1: Create ArbitrageScreen**

```tsx
// src/screens/ArbitrageScreen.tsx

import React, { useEffect } from "react";
import { View, Text, FlatList, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FilterChips } from "../components/FilterChips";
import { ArbitrageRow } from "../components/ArbitrageRow";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { ConnectionBanner } from "../components/ConnectionBanner";
import { useArbitrageStore } from "../stores/arbitrageStore";
import { colors, typography } from "../theme/tokens";
import { STALE_DATA_THRESHOLD_MS } from "../utils/constants";
import type { ArbitrageFilter } from "../types";

const FILTERS: ArbitrageFilter[] = ["all", "2-hop", "3-hop", "profitable"];
const FILTER_LABELS: Record<ArbitrageFilter, string> = {
  all: "All Paths",
  "2-hop": "2-hop",
  "3-hop": "3-hop",
  profitable: "Profitable",
};

export function ArbitrageScreen() {
  const {
    opportunities,
    filter,
    loading,
    error,
    lastUpdated,
    isConnected,
    fetchOpportunities,
    setFilter,
  } = useArbitrageStore();

  useEffect(() => {
    fetchOpportunities();
  }, []);

  let filtered = opportunities;
  if (filter === "2-hop") filtered = opportunities.filter((o) => o.hops === 2);
  if (filter === "3-hop") filtered = opportunities.filter((o) => o.hops === 3);
  if (filter === "profitable") filtered = opportunities.filter((o) => o.profitUsd > 0);

  const isStale = lastUpdated
    ? Date.now() - lastUpdated > STALE_DATA_THRESHOLD_MS
    : false;

  const bestProfit = opportunities.length
    ? Math.max(...opportunities.map((o) => o.profitPct))
    : 0;
  const avgGas = opportunities.length
    ? opportunities.reduce((s, o) => s + o.gasUsd, 0) / opportunities.length
    : 0;

  if (error) return <ErrorState onRetry={fetchOpportunities} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ConnectionBanner visible={!isConnected} />

      <View style={{ paddingHorizontal: 16 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <Text style={typography.largeTitle}>Arbitrage</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: isStale ? colors.warning : colors.positive,
              }}
            />
            <Text style={{ fontSize: 13, color: colors.textMuted }}>
              {isStale ? "Stale" : "Live"}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View
          style={{
            flexDirection: "row",
            gap: 24,
            marginBottom: 20,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.divider,
          }}
        >
          <View>
            <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: 2 }}>
              Open
            </Text>
            <Text style={{ fontSize: 20, fontWeight: "700", color: colors.textPrimary }}>
              {opportunities.length}
            </Text>
          </View>
          <View>
            <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: 2 }}>
              Best
            </Text>
            <Text style={{ fontSize: 20, fontWeight: "700", color: colors.positive }}>
              {bestProfit.toFixed(2)}%
            </Text>
          </View>
          <View>
            <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: 2 }}>
              Avg gas
            </Text>
            <Text style={{ fontSize: 20, fontWeight: "700", color: colors.textPrimary }}>
              ${avgGas.toFixed(2)}
            </Text>
          </View>
        </View>

        <FilterChips
          options={FILTERS.map((f) => FILTER_LABELS[f])}
          selected={FILTER_LABELS[filter]}
          onSelect={(label) => {
            const key = (Object.keys(FILTER_LABELS) as ArbitrageFilter[]).find(
              (k) => FILTER_LABELS[k] === label
            );
            if (key) setFilter(key);
          }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchOpportunities} />
        }
        renderItem={({ item }) => <ArbitrageRow opportunity={item} />}
        ListEmptyComponent={
          <EmptyState message="No opportunities detected" />
        }
      />
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/ArbitrageScreen.tsx
git commit -m "feat: add Arbitrage screen with stats, filters, and connection status"
```

### Task 18: Create Settings screen

**Files:**
- Create: `src/screens/SettingsScreen.tsx`

- [ ] **Step 1: Create SettingsScreen**

```tsx
// src/screens/SettingsScreen.tsx

import React from "react";
import { View, Text, Switch, ScrollView, Pressable, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CoinIcon } from "../components/CoinIcon";
import { useSettingsStore } from "../stores/settingsStore";
import { useCoinStore } from "../stores/coinStore";
import { colors, typography } from "../theme/tokens";
import Constants from "expo-constants";

const PROFIT_OPTIONS = [0.001, 0.002, 0.005, 0.01];
const PROFIT_LABELS = ["0.1%", "0.2%", "0.5%", "1.0%"];

function SettingsRow({
  label,
  right,
}: {
  label: string;
  right: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
      }}
    >
      <Text style={{ fontSize: 15, color: colors.textPrimary }}>{label}</Text>
      {right}
    </View>
  );
}

export function SettingsScreen() {
  const {
    notifications,
    watchlist,
    setNotificationSetting,
    removeFromWatchlist,
  } = useSettingsStore();
  const { coins } = useCoinStore();

  const watchlistCoins = coins.filter((c) => watchlist.includes(c.id));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, paddingHorizontal: 16 }}>
        <Text style={{ ...typography.largeTitle, marginBottom: 24 }}>Settings</Text>

        {/* Notifications */}
        <Text style={{ ...typography.sectionLabel, marginBottom: 12 }}>
          Notifications
        </Text>

        <SettingsRow
          label="Signal Alerts"
          right={
            <Switch
              value={notifications.signalAlerts}
              onValueChange={(v) => setNotificationSetting("signalAlerts", v)}
              trackColor={{ false: colors.textDim, true: colors.positive }}
            />
          }
        />
        {notifications.signalAlerts && (
          <>
            <SettingsRow
              label="  Buy Signals"
              right={
                <Switch
                  value={notifications.buySignals}
                  onValueChange={(v) => setNotificationSetting("buySignals", v)}
                  trackColor={{ false: colors.textDim, true: colors.positive }}
                />
              }
            />
            <SettingsRow
              label="  Sell Signals"
              right={
                <Switch
                  value={notifications.sellSignals}
                  onValueChange={(v) =>
                    setNotificationSetting("sellSignals", v)
                  }
                  trackColor={{ false: colors.textDim, true: colors.positive }}
                />
              }
            />
          </>
        )}

        <SettingsRow
          label="Arbitrage Alerts"
          right={
            <Switch
              value={notifications.arbitrageAlerts}
              onValueChange={(v) =>
                setNotificationSetting("arbitrageAlerts", v)
              }
              trackColor={{ false: colors.textDim, true: colors.positive }}
            />
          }
        />
        {notifications.arbitrageAlerts && (
          <SettingsRow
            label="  Min Profit"
            right={
              <View style={{ flexDirection: "row", gap: 4 }}>
                {PROFIT_OPTIONS.map((val, i) => (
                  <Pressable
                    key={val}
                    onPress={() =>
                      setNotificationSetting("minProfitThreshold", val)
                    }
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 6,
                      backgroundColor:
                        notifications.minProfitThreshold === val
                          ? colors.surfaceElevated
                          : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        color:
                          notifications.minProfitThreshold === val
                            ? colors.textPrimary
                            : colors.textMuted,
                        fontWeight:
                          notifications.minProfitThreshold === val
                            ? "600"
                            : "400",
                      }}
                    >
                      {PROFIT_LABELS[i]}
                    </Text>
                  </Pressable>
                ))}
              </View>
            }
          />
        )}

        <SettingsRow
          label="Prediction Changes"
          right={
            <Switch
              value={notifications.predictionChanges}
              onValueChange={(v) =>
                setNotificationSetting("predictionChanges", v)
              }
              trackColor={{ false: colors.textDim, true: colors.positive }}
            />
          }
        />

        {/* Watchlist */}
        <Text
          style={{ ...typography.sectionLabel, marginTop: 32, marginBottom: 12 }}
        >
          Watchlist
        </Text>
        {watchlistCoins.map((coin) => (
          <Pressable
            key={coin.id}
            onPress={() => removeFromWatchlist(coin.id)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: colors.divider,
            }}
          >
            <CoinIcon ticker={coin.ticker} size={32} />
            <Text style={typography.rowTitle}>{coin.name}</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>
              {coin.ticker}
            </Text>
            <Text
              style={{
                marginLeft: "auto",
                fontSize: 12,
                color: colors.negative,
              }}
            >
              Remove
            </Text>
          </Pressable>
        ))}
        {watchlistCoins.length === 0 && (
          <Text style={{ fontSize: 13, color: colors.textMuted, paddingVertical: 14 }}>
            No coins in watchlist
          </Text>
        )}

        {/* About */}
        <Text
          style={{ ...typography.sectionLabel, marginTop: 32, marginBottom: 12 }}
        >
          About
        </Text>
        <SettingsRow
          label="Version"
          right={
            <Text style={{ fontSize: 13, color: colors.textMuted }}>
              {Constants.expoConfig?.version ?? "1.0.0"}
            </Text>
          }
        />
        <Pressable
          onPress={() => Linking.openURL("mailto:support@cryptopulse.app")}
        >
          <SettingsRow
            label="Support"
            right={
              <Text style={{ fontSize: 13, color: colors.textMuted }}>›</Text>
            }
          />
        </Pressable>
        <SettingsRow
          label="Terms of Service"
          right={
            <Text style={{ fontSize: 13, color: colors.textMuted }}>›</Text>
          }
        />
        <SettingsRow
          label="Privacy Policy"
          right={
            <Text style={{ fontSize: 13, color: colors.textMuted }}>›</Text>
          }
        />

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/SettingsScreen.tsx
git commit -m "feat: add Settings screen with notification prefs and watchlist"
```

### Task 19: Wire up navigation

**Files:**
- Create: `src/app/_layout.tsx`
- Modify: `App.tsx` (entry point)

- [ ] **Step 1: Create tab navigator layout**

```tsx
// src/app/_layout.tsx

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Svg, { Rect, Polyline, Polygon, Circle, Path } from "react-native-svg";
import { DashboardScreen } from "../screens/DashboardScreen";
import { MarketsScreen } from "../screens/MarketsScreen";
import { CoinDetailScreen } from "../screens/CoinDetailScreen";
import { SignalsScreen } from "../screens/SignalsScreen";
import { ArbitrageScreen } from "../screens/ArbitrageScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { colors } from "../theme/tokens";

const Tab = createBottomTabNavigator();
const MarketsStack = createNativeStackNavigator();

function MarketsStackScreen() {
  return (
    <MarketsStack.Navigator
      screenOptions={{ headerShown: false }}
    >
      <MarketsStack.Screen name="MarketsList" component={MarketsScreen} />
      <MarketsStack.Screen name="CoinDetail" component={CoinDetailScreen} />
    </MarketsStack.Navigator>
  );
}

function HomeIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Rect x="3" y="3" width="7" height="7" />
      <Rect x="14" y="3" width="7" height="7" />
      <Rect x="3" y="14" width="7" height="7" />
      <Rect x="14" y="14" width="7" height="7" />
    </Svg>
  );
}

function MarketsIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </Svg>
  );
}

function SignalsIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </Svg>
  );
}

function ArbitrageIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Polyline points="17 1 21 5 17 9" />
      <Path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <Polyline points="7 23 3 19 7 15" />
      <Path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </Svg>
  );
}

function SettingsIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Circle cx="12" cy="12" r="3" />
      <Path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    </Svg>
  );
}

export default function RootLayout() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.background,
            borderTopColor: colors.divider,
            borderTopWidth: 1,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: { fontSize: 10, marginTop: 4 },
        }}
      >
        <Tab.Screen
          name="Home"
          component={DashboardScreen}
          options={{ tabBarIcon: ({ color }) => <HomeIcon color={color} /> }}
        />
        <Tab.Screen
          name="Markets"
          component={MarketsStackScreen}
          options={{ tabBarIcon: ({ color }) => <MarketsIcon color={color} /> }}
        />
        <Tab.Screen
          name="Signals"
          component={SignalsScreen}
          options={{ tabBarIcon: ({ color }) => <SignalsIcon color={color} /> }}
        />
        <Tab.Screen
          name="Arbitrage"
          component={ArbitrageScreen}
          options={{ tabBarIcon: ({ color }) => <ArbitrageIcon color={color} /> }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ tabBarIcon: ({ color }) => <SettingsIcon color={color} /> }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

- [ ] **Step 2: Update App.tsx entry point**

```tsx
// App.tsx

import "./global.css";
import RootLayout from "./src/app/_layout";

export default RootLayout;
```

- [ ] **Step 3: Run the app and verify all tabs render**

```bash
npx expo start
```

Verify: all 5 tabs visible, each screen renders its layout, Markets → tap coin → CoinDetail works, back navigation works.

- [ ] **Step 4: Commit**

```bash
git add src/app/_layout.tsx App.tsx
git commit -m "feat: wire up tab navigation with all screens"
```

### Task 20: Final integration test

- [ ] **Step 1: Run the full app on simulator**

```bash
npx expo start --ios
```

Walk through:
1. Dashboard loads with sentiment, predictions, signals, arbitrage
2. Markets tab shows coin list with sparklines
3. Tap a coin → Coin Detail with chart, prediction, signals
4. Back navigation works
5. Signals tab with segmented filter
6. Arbitrage tab with stats, filters, live indicator
7. Settings tab with toggles and watchlist
8. Pull-to-refresh on all data screens

- [ ] **Step 2: Run tests**

```bash
npx jest
```

Expected: format utility tests pass.

- [ ] **Step 3: Commit any final fixes**

```bash
git add src/ App.tsx
git commit -m "feat: complete CryptoPulse v1 with all screens and mock data"
```
