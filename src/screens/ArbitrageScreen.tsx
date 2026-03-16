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
