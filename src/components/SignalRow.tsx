import React from "react";
import { View, Text, Pressable } from "react-native";
import { CoinIcon } from "./CoinIcon";
import { colors, typography } from "../theme/tokens";
import { timeAgo, addCommas } from "../utils/format";
import type { Signal } from "../types";

interface SignalRowProps {
  signal: Signal;
  onPress?: () => void;
}

export function SignalRow({ signal, onPress }: SignalRowProps) {
  const isBuy = signal.direction === "buy";
  const priceStr = "$" + addCommas(signal.price.toFixed(2));
  return (
    <Pressable onPress={onPress} style={{ paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <CoinIcon ticker={signal.ticker} size={40} />
          <View>
            <Text style={typography.rowTitle}>{signal.ticker} / USDT</Text>
            <Text style={{ fontSize: 13, color: colors.textMuted }}>{priceStr}</Text>
          </View>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: isBuy ? colors.positive : colors.negative }}>{isBuy ? "Buy" : "Sell"}</Text>
          <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 1 }}>{timeAgo(signal.triggeredAt)}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 6, paddingLeft: 52, flexWrap: "wrap" }}>
        {signal.indicators.map((ind) => (
          <View key={ind.name} style={{ backgroundColor: colors.surface, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 }}>
            <Text style={{ fontSize: 11, color: colors.textMuted }}>{ind.name} {ind.value}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}
