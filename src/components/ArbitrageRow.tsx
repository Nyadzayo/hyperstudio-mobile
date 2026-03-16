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
  const tvlStr = opportunity.tvlUsd >= 1_000_000 ? `$${(opportunity.tvlUsd / 1_000_000).toFixed(1)}M` : `$${(opportunity.tvlUsd / 1_000).toFixed(0)}K`;
  return (
    <Pressable onPress={onPress} style={{ paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <View>
          <Text style={typography.rowTitle}>{pathStr}</Text>
          <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>{opportunity.hops}-hop · {opportunity.protocol}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.positive }}>+{opportunity.profitPct.toFixed(2)}%</Text>
          <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 1 }}>${opportunity.profitUsd.toFixed(2)} net</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 20 }}>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>Input <Text style={{ color: colors.textSecondary }}>{opportunity.inputAmount} {opportunity.inputToken}</Text></Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>Gas <Text style={{ color: colors.textSecondary }}>${opportunity.gasUsd.toFixed(2)}</Text></Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>TVL <Text style={{ color: colors.textSecondary }}>{tvlStr}</Text></Text>
      </View>
    </Pressable>
  );
}
