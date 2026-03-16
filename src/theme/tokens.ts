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

export const coinBrands: Record<string, { color: string; bg: string }> = {
  BTC: { color: "#f7931a", bg: "#1c1a10" },
  ETH: { color: "#627eea", bg: "#1a1a2e" },
  SOL: { color: "#9945FF", bg: "#1c1c3a" },
  AVAX: { color: "#e84142", bg: "#1c1015" },
  LINK: { color: "#2a5ada", bg: "#0f1a2e" },
  UNI: { color: "#ff007a", bg: "#1c102a" },
};
