# CryptoPulse — Crypto Prediction Mobile App Design

## Overview

A cross-platform mobile app (iOS + Android) that delivers crypto price predictions, technical signal alerts, and arbitrage opportunities to a broad audience — from beginners to advanced traders. The app uses a dashboard-first UX with progressive disclosure, dark mode dominant styling, and production-grade charting.

## Target Users

Broad audience with progressive disclosure:
- **Beginners**: simple up/down predictions, confidence badges, clear buy/sell signals
- **Intermediate**: indicator details, prediction accuracy, signal reasoning
- **Advanced**: full technical data, historical accuracy metrics, arbitrage path details

## Core Features

### 1. Price Predictions
- AI/ML-powered price forecasts for 24h, 7d, and 30d timeframes
- Confidence level per prediction (High / Medium / Low)
- Model accuracy tracking (rolling 30-day accuracy percentage)
- Displayed on dashboard summary, markets list, and coin detail screens

### 2. Signal Alerts
- Buy/sell signals generated from technical indicators
- Supported indicators: RSI, MACD, Bollinger Bands, EMA crossovers, volume spikes
- Each signal shows: coin pair, direction, triggering indicators, time since trigger
- Filterable by: All, Buy, Sell, Past
- Push notifications for new signals

### 3. Arbitrage Opportunities
- Live arbitrage cycle detection across Uniswap V2 pools
- Each opportunity shows: token path, hop count, optimal input, net profit (after gas), gas cost, TVL
- Filterable by: All Paths, 2-hop, 3-hop, Profitable
- Real-time updates via WebSocket

## App Structure

### Navigation
Bottom tab bar with 5 tabs, each with its own navigation stack:

| Tab | Label | Purpose |
|-----|-------|---------|
| 1 | Home | Dashboard with summary of all three pillars |
| 2 | Markets | Coin list with sparklines, search, filters |
| 3 | Signals | Active and historical buy/sell signals |
| 4 | Arbitrage | Live arbitrage opportunities |
| 5 | Settings | Notifications, watchlist, preferences |

### Progressive Disclosure Model
- **Surface** (dashboard cards): direction arrow, percentage, confidence badge
- **Mid** (tap card): expanded view with simple line chart, prediction timeline, signal reasoning
- **Deep** (detail screen): full chart, all indicators, historical accuracy, methodology

## Screen Designs

### Screen 1: Dashboard (Home)
- **Header**: greeting + notification bell icon
- **Market Sentiment**: muted uppercase label, sentiment text (Bullish/Bearish) with color, percentage context
- **Predictions section**: uppercase label + "See all" link, list of top 3 coins showing icon, ticker, price, prediction %, confidence level
- **Signals section**: uppercase label + "See all" link, latest signal showing coin pair, indicators, direction, time
- **Arbitrage section**: uppercase label + "See all" link, top opportunity showing path, hop count, profit %, net profit

Layout: vertical scroll with stacked sections. No cards with borders or backgrounds — clean list rows separated by subtle 1px dividers (`#151b2e`).

### Screen 2: Markets
- **Search bar**: rounded, dark background (`#131928`)
- **Filter chips**: All (active with `#1c2438` background), Watchlist, Gainers, Losers — text only, no borders on inactive
- **Coin list**: each row contains:
  - Coin icon (40px circle, brand color on dark tinted background)
  - Name + ticker
  - 7-day sparkline (90px wide, 36px tall, real chart data via charting library)
  - Current price + 24h change percentage
- Rows separated by 1px dividers

### Screen 3: Coin Detail
- **Back chevron** + coin icon + name/ticker
- **Large price display**: integer bold, decimals muted
- **Change**: dollar amount + percentage, colored green/red
- **Interactive chart**: full-width area chart with:
  - Y-axis price labels, X-axis time labels
  - Grid lines (`#151b2e`)
  - Gradient fill under line
  - Touch crosshair with price/time tooltip
  - Current price dot
- **Time range selector**: 1H, 1D, 1W, 1M, 1Y, All — pill style, active has `#1c2438` background
- **Prediction section**: separated by divider, shows 24h target, 7d target, model accuracy
- **Active Signals section**: separated by divider, list of current signals for this coin

### Screen 4: Signals
- **Header**: "Signals" title + settings icon
- **Segmented control**: Active / Buy / Sell / Past
- **Signal list**: each row contains:
  - Coin icon (40px circle)
  - Coin pair name + current price
  - Direction text (Buy/Sell, colored green/red)
  - Time since trigger
  - Indicator chips below: muted text on `#131928` background (e.g., "RSI 28.4", "MACD Cross", "Vol +43%")
- Rows separated by 1px dividers. No colored borders on rows.

### Screen 5: Arbitrage
- **Header**: "Arbitrage" title + live indicator (small green dot + "Live" text)
- **Summary stats row**: Open count, Best profit %, Avg gas — plain numbers, muted labels, separated by whitespace not boxes
- **Opportunity list**: each row contains:
  - Token path as text (e.g., "ETH → USDC → DAI")
  - Hop count + protocol
  - Profit percentage (green, right-aligned)
  - Net profit in USD
  - Detail line: Input amount, Gas cost, TVL
- Rows separated by 1px dividers

### Screen 6: Settings
Grouped list with section headers (same uppercase label style as other screens).

**Notifications section:**
- Row: "Signal Alerts" — toggle (default on). When enabled, sub-rows appear:
  - "Buy Signals" — toggle
  - "Sell Signals" — toggle
- Row: "Arbitrage Alerts" — toggle (default on)
  - "Min Profit Threshold" — stepper (0.1%, 0.2%, 0.5%, 1.0%)
- Row: "Prediction Changes" — toggle (default off)

**Watchlist section:**
- Row per watched coin: coin icon (32px) + name + ticker, swipe-to-remove
- "Add Coin" row at bottom, opens search modal

**About section:**
- Row: "Version" — right-detail text
- Row: "Support" — chevron, opens email/web
- Row: "Terms of Service" — chevron
- Row: "Privacy Policy" — chevron

All rows use `text-primary` for labels, `text-muted` for detail text. Toggles use `positive` color when on, `#374151` track when off. Rows separated by 1px `divider` lines. Section headers use the standard section label style (12px, uppercase, `text-muted`).

### Empty & Error States

All data screens handle three degraded states:

**Empty state** (no data available):
- Centered SVG icon (not emoji) + single-line message + optional action button
- Signals: "No active signals right now"
- Arbitrage: "No opportunities detected"
- Markets watchlist filter: "Add coins to your watchlist" + "Browse Markets" button
- Search no results: "No coins match your search"

**Error state** (API/network failure):
- Centered error icon + "Something went wrong" + "Try Again" button
- Tapping "Try Again" retries the failed request

**Disconnected state** (WebSocket lost):
- Thin banner at top of affected screen: "Reconnecting..." in `text-muted` on `surface` background
- When reconnected: banner dismisses, data refreshes automatically
- Stale data (>5 minutes old): subtitle "Data may be outdated" under the Live indicator on Arbitrage screen, dot changes from green to yellow (`#fbbf24`)

## Visual Design System

### Colors
| Token | Value | Usage |
|-------|-------|-------|
| `background` | `#0b0f1a` | App background |
| `surface` | `#131928` | Search bars, input fields, chips |
| `surface-elevated` | `#1c2438` | Active filters, selected states |
| `divider` | `#151b2e` | Row separators, section borders |
| `text-primary` | `#ffffff` | Headings, prices, primary content |
| `text-secondary` | `#9ca3af` | Indicator names, signal descriptions |
| `text-muted` | `#4b5563` | Labels, tickers, timestamps, inactive tabs |
| `text-dim` | `#374151` | Chart axis labels, grid lines |
| `positive` | `#10b981` | Buy signals, price up, profit |
| `negative` | `#ef4444` | Sell signals, price down, loss |
| `accent` | `#06b6d4` | Active tab indicator (Home tab) |

### Typography
- **Large title**: 28px, weight 700, letter-spacing -0.5px
- **Price large**: 34px, weight 800, letter-spacing -1px
- **Row title**: 15-16px, weight 600
- **Body**: 13px, weight 400-500
- **Section label**: 12-13px, weight 500, uppercase, letter-spacing 0.8px
- **Caption**: 11-12px, weight 400
- **Font stack**: SF Pro Display / SF Pro Text (system)

### Design Principles
- Color carries meaning, not decoration — green/red only for directional data
- No colored borders on cards or rows
- No gradient backgrounds on cards
- No emoji as icons — use SVG icons
- Subtle 1px dividers, never card outlines
- Generous spacing — content breathes
- Typography hierarchy does the heavy lifting (size + weight), not color
- Production-grade: benchmarked against Coinbase, Robinhood, Bloomberg mobile

### Coin Icons
Each coin has a branded icon: single character/symbol on a dark-tinted circle that references the coin's brand color:
- BTC: `#f7931a` on `#1c1a10`
- ETH: `#627eea` on `#1a1a2e`
- SOL: `#9945FF` on `#1c1c3a`
- AVAX: `#e84142` on `#1c1015`
- LINK: `#2a5ada` on `#0f1a2e`
- UNI: `#ff007a` on `#1c102a`

In production, use actual coin logo images from CoinGecko or CoinMarketCap APIs. For coins without a logo, fall back to a circle with `surface-elevated` background and the first two letters of the ticker in `text-primary`.

## Tech Stack

### Frontend

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | React Native + Expo | Cross-platform, OTA updates, fast iteration |
| Navigation | React Navigation (bottom tabs + native stack) | Industry standard, native transitions |
| State management | Zustand | Lightweight, no boilerplate, great for real-time data |
| Charts | `react-native-wagmi-charts` | Built for crypto, gesture-based crosshair, supports sparklines and full charts |
| Real-time data | WebSocket (native) | Live price updates, signal push, arbitrage feed |
| Push notifications | Expo Notifications + FCM/APNs | Signal and arbitrage alerts |
| Local storage | MMKV | Fastest RN storage, for watchlist and preferences |
| Styling | Nativewind (Tailwind CSS for RN) | Consistent design tokens, dark theme, responsive |

### Backend (separate project, not in scope for this spec)

The backend is a separate project to be built independently. The mobile app will be developed against mock data until the backend is ready.

| Service | Responsibility |
|---------|---------------|
| Price API | Aggregates prices from exchanges, serves historical OHLCV data |
| Prediction Service | ML models producing 24h/7d/30d price forecasts with confidence |
| Signal Engine | Computes technical indicators (RSI, MACD, BB, EMA), generates buy/sell signals |
| Arbitrage Service | Detects arbitrage cycles (can pull from existing Django engine or reimplement) |
| WebSocket Gateway | Pushes live price, signal, and arbitrage updates to connected clients |
| Notification Service | Delivers push notifications for signals and arbitrage alerts |

### Development Data Strategy

During frontend development (before the backend exists), the app uses local mock data:

- **Fixture files**: JSON fixtures in `src/mocks/` with realistic sample data for each endpoint
- **Mock API layer**: a `src/services/api.ts` module with a `useMockData` flag. When true, reads from fixtures. When false, calls the real backend. All screens import from this module, never directly from fixtures.
- **WebSocket mock**: a `src/services/ws-mock.ts` that emits simulated events on a timer for price ticks, new signals, and arbitrage updates
- **Switchover**: when the backend is ready, flip `useMockData` to false and update the base URL. No screen code changes required.

### Data Flow
```
Exchanges / Uniswap Subgraph
        │
        ▼
  Backend Services (Price, Prediction, Signal, Arbitrage)
        │
        ├──▶ WebSocket Gateway ──▶ Mobile App (real-time)
        │
        └──▶ Notification Service ──▶ Push Notification ──▶ Mobile App (background)
```

### API Contract

```
REST endpoints:

  GET /api/coins
  Response: { coins: [{ id, name, ticker, logoUrl, price, change24h, sparklineData: number[] }] }

  GET /api/coins/:id
  Response: { id, name, ticker, logoUrl, price, change24h, changeDollar24h, prediction: { target24h, target7d, confidence: "high"|"medium"|"low", accuracy30d: number }, signals: [{ id, direction, indicator, triggeredAt }] }

  GET /api/coins/:id/history?range=1h|1d|1w|1m|1y|all
  Response: { data: [{ time: unix_timestamp, value: number }] }

  GET /api/sentiment
  Response: { direction: "bullish"|"bearish"|"neutral", positiveSignalPct: number, summary: string }

  GET /api/predictions
  Response: { predictions: [{ coinId, ticker, price, predicted24hChange, predicted7dChange, predicted30dChange, confidence }] }

  GET /api/signals?filter=all|buy|sell|past&limit=20&cursor=string
  Response: { signals: [{ id, coinId, ticker, price, direction: "buy"|"sell", indicators: [{ name, value }], triggeredAt }], nextCursor: string|null }

  GET /api/arbitrage
  Response: { opportunities: [{ id, path: string[], hops, protocol, profitPct, profitUsd, gasUsd, inputAmount, inputToken, tvlUsd }] }

  GET /api/arbitrage/:id
  Response: { id, path, hops, protocol, profitPct, profitUsd, gasUsd, inputAmount, inputToken, tvlUsd, pools: [{ address, reserves }] }

WebSocket messages (JSON):

  { type: "price", coinId, price, change24h }
  { type: "signal", id, coinId, ticker, direction, indicators, triggeredAt }
  { type: "arbitrage", id, path, profitPct, profitUsd, gasUsd, status: "new"|"updated"|"expired" }

Push notification payloads:

  { type: "signal.new", coinId, ticker, direction, summary }
  { type: "arbitrage.high", id, path, profitPct }
  { type: "prediction.alert", coinId, ticker, changeDirection, newTarget }
```

### WebSocket Behavior

- **Authentication**: connect with auth token as query param (`?token=xxx`), server validates before accepting
- **Reconnection**: exponential backoff starting at 1s, max 30s, with jitter. After 5 failures, show "Reconnecting..." banner on affected screens
- **Message format**: JSON over WSS
- **Stale data**: if no message received in 60s, client sends ping. If no pong in 10s, treat as disconnected and start reconnection
- **Rate limiting**: server throttles price ticks to max 1 per coin per second

### Push Notification Flow

- **Permission request**: prompted after the user adds their first watchlist coin or enables any notification toggle in Settings — not on first launch
- **If denied**: notification toggles in Settings show "Enable in System Settings" link, all notification features degrade gracefully (real-time data still works via WebSocket, user just doesn't get background alerts)
- **Payload handling**: tapping a notification deep-links to the relevant screen (signal → Signals tab, arbitrage → Arbitrage tab)

## Monetization

None currently. Product-first approach — monetization to be determined after user validation.

## Out of Scope (for v1)

- Portfolio tracking / wallet connection
- Trade execution
- Social features (following, sharing)
- Candlestick charts (simple line charts only for v1)
- Custom indicator configuration
- Multi-language support
- Light mode (dark only for v1, adaptive in v2)
