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
