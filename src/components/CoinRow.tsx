import React from "react";
import { View, Text, Pressable } from "react-native";
import { LineChart } from "react-native-wagmi-charts";
import { CoinIcon } from "./CoinIcon";
import { colors, typography } from "../theme/tokens";
import { formatPercentage, addCommas } from "../utils/format";
import type { Coin } from "../types";

interface CoinRowProps {
  coin: Coin;
  onPress: () => void;
}

export function CoinRow({ coin, onPress }: CoinRowProps) {
  const isPositive = coin.change24h >= 0;
  const sparkData = coin.sparklineData.map((value, index) => ({ timestamp: index, value }));
  const priceStr = coin.price >= 1 ? "$" + addCommas(coin.price.toFixed(0)) : "$" + coin.price.toFixed(4);

  return (
    <Pressable onPress={onPress} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
      <CoinIcon ticker={coin.ticker} size={40} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={typography.rowTitle}>{coin.name}</Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>{coin.ticker}</Text>
      </View>
      <View style={{ width: 90, height: 36, marginRight: 12 }}>
        <LineChart.Provider data={sparkData}>
          <LineChart width={90} height={36}>
            <LineChart.Path color={isPositive ? colors.positive : colors.negative} width={1.5} />
          </LineChart>
        </LineChart.Provider>
      </View>
      <View style={{ alignItems: "flex-end", width: 85 }}>
        <Text style={{ fontSize: 15, fontWeight: "600", color: colors.textPrimary }}>{priceStr}</Text>
        <Text style={{ fontSize: 13, fontWeight: "500", color: isPositive ? colors.positive : colors.negative }}>{formatPercentage(coin.change24h)}</Text>
      </View>
    </Pressable>
  );
}
