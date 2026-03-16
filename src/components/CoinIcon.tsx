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
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bgColor, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontSize, fontWeight: "700", color: textColor }}>{ticker.slice(0, 2)}</Text>
    </View>
  );
}
