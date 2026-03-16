// src/screens/MarketsScreen.tsx

import React, { useEffect } from "react";
import { View, Text, TextInput, FlatList, RefreshControl } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CoinRow } from "../components/CoinRow";
import { FilterChips } from "../components/FilterChips";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { useCoinStore } from "../stores/coinStore";
import { useSettingsStore } from "../stores/settingsStore";
import { colors, typography } from "../theme/tokens";
import type { Coin } from "../types";

const FILTERS = ["All", "Watchlist", "Gainers", "Losers"];

export function MarketsScreen() {
  const {
    coins,
    loading,
    error,
    searchQuery,
    activeFilter,
    fetchCoins,
    setSearchQuery,
    setActiveFilter,
  } = useCoinStore();
  const { watchlist } = useSettingsStore();
  const navigation = useNavigation<any>();

  useEffect(() => {
    fetchCoins();
  }, []);

  let filtered: Coin[] = coins;

  // Apply filter
  if (activeFilter === "Watchlist") {
    filtered = filtered.filter((c) => watchlist.includes(c.id));
  } else if (activeFilter === "Gainers") {
    filtered = filtered.filter((c) => c.change24h > 0).sort((a, b) => b.change24h - a.change24h);
  } else if (activeFilter === "Losers") {
    filtered = filtered.filter((c) => c.change24h < 0).sort((a, b) => a.change24h - b.change24h);
  }

  // Apply search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.ticker.toLowerCase().includes(q)
    );
  }

  if (error) return <ErrorState onRetry={fetchCoins} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: 16 }}>
        <Text style={{ ...typography.largeTitle, marginBottom: 18 }}>Markets</Text>

        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search coins"
          placeholderTextColor={colors.textMuted}
          style={{
            backgroundColor: colors.surface,
            borderRadius: 10,
            padding: 10,
            paddingLeft: 14,
            fontSize: 14,
            color: colors.textPrimary,
            marginBottom: 18,
          }}
        />

        <FilterChips
          options={FILTERS}
          selected={activeFilter}
          onSelect={setActiveFilter}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchCoins} />
        }
        renderItem={({ item }) => (
          <CoinRow
            coin={item}
            onPress={() => navigation.navigate("CoinDetail", { coinId: item.id })}
          />
        )}
        ListEmptyComponent={
          activeFilter === "Watchlist" ? (
            <EmptyState
              message="Add coins to your watchlist"
              actionLabel="Browse Markets"
              onAction={() => setActiveFilter("All")}
            />
          ) : searchQuery ? (
            <EmptyState message="No coins match your search" />
          ) : null
        }
      />
    </SafeAreaView>
  );
}
