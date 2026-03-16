// src/screens/SignalsScreen.tsx

import React, { useEffect } from "react";
import { View, Text, FlatList, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SegmentedControl } from "../components/SegmentedControl";
import { SignalRow } from "../components/SignalRow";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { useSignalStore } from "../stores/signalStore";
import { colors, typography } from "../theme/tokens";
import type { SignalFilter } from "../types";

const FILTER_MAP: Record<string, SignalFilter> = {
  Active: "all",
  Buy: "buy",
  Sell: "sell",
  Past: "past",
};
const FILTER_OPTIONS = Object.keys(FILTER_MAP);

export function SignalsScreen() {
  const { signals, filter, loading, error, fetchSignals, setFilter } =
    useSignalStore();

  useEffect(() => {
    fetchSignals();
  }, []);

  const selectedLabel =
    FILTER_OPTIONS.find((k) => FILTER_MAP[k] === filter) ?? "Active";

  if (error) return <ErrorState onRetry={() => fetchSignals()} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: 16 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <Text style={typography.largeTitle}>Signals</Text>
        </View>

        <SegmentedControl
          options={FILTER_OPTIONS}
          selected={selectedLabel}
          onSelect={(label) => setFilter(FILTER_MAP[label])}
        />
      </View>

      <FlatList
        data={signals}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={() => fetchSignals()} />
        }
        renderItem={({ item }) => <SignalRow signal={item} />}
        ListEmptyComponent={
          <EmptyState message="No active signals right now" />
        }
      />
    </SafeAreaView>
  );
}
