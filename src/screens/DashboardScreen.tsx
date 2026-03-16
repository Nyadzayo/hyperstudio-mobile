// src/screens/DashboardScreen.tsx

import React, { useEffect } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { SectionHeader } from "../components/SectionHeader";
import { CoinIcon } from "../components/CoinIcon";
import { SignalRow } from "../components/SignalRow";
import { ArbitrageRow } from "../components/ArbitrageRow";
import { ErrorState } from "../components/ErrorState";
import { usePredictionStore } from "../stores/predictionStore";
import { useSignalStore } from "../stores/signalStore";
import { useArbitrageStore } from "../stores/arbitrageStore";
import { colors, typography } from "../theme/tokens";
import { formatPercentage, addCommas } from "../utils/format";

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
                      ${addCommas(pred.price.toFixed(0))}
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
