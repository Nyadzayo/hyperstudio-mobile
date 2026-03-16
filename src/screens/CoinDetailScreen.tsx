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
  const navigation = useNavigation();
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
            {isPositive ? "+" : ""}${addCommas(Math.abs(coin.changeDollar24h).toFixed(2))} ({formatPercentage(coin.change24h)})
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
