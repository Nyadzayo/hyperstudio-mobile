// src/screens/SettingsScreen.tsx

import React from "react";
import { View, Text, Switch, ScrollView, Pressable, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CoinIcon } from "../components/CoinIcon";
import { useSettingsStore } from "../stores/settingsStore";
import { useCoinStore } from "../stores/coinStore";
import { colors, typography } from "../theme/tokens";
import Constants from "expo-constants";

const PROFIT_OPTIONS = [0.001, 0.002, 0.005, 0.01];
const PROFIT_LABELS = ["0.1%", "0.2%", "0.5%", "1.0%"];

function SettingsRow({
  label,
  right,
}: {
  label: string;
  right: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
      }}
    >
      <Text style={{ fontSize: 15, color: colors.textPrimary }}>{label}</Text>
      {right}
    </View>
  );
}

export function SettingsScreen() {
  const {
    notifications,
    watchlist,
    setNotificationSetting,
    removeFromWatchlist,
  } = useSettingsStore();
  const { coins } = useCoinStore();

  const watchlistCoins = coins.filter((c) => watchlist.includes(c.id));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, paddingHorizontal: 16 }}>
        <Text style={{ ...typography.largeTitle, marginBottom: 24 }}>Settings</Text>

        {/* Notifications */}
        <Text style={{ ...typography.sectionLabel, marginBottom: 12 }}>
          Notifications
        </Text>

        <SettingsRow
          label="Signal Alerts"
          right={
            <Switch
              value={notifications.signalAlerts}
              onValueChange={(v) => setNotificationSetting("signalAlerts", v)}
              trackColor={{ false: colors.textDim, true: colors.positive }}
            />
          }
        />
        {notifications.signalAlerts && (
          <>
            <SettingsRow
              label="  Buy Signals"
              right={
                <Switch
                  value={notifications.buySignals}
                  onValueChange={(v) => setNotificationSetting("buySignals", v)}
                  trackColor={{ false: colors.textDim, true: colors.positive }}
                />
              }
            />
            <SettingsRow
              label="  Sell Signals"
              right={
                <Switch
                  value={notifications.sellSignals}
                  onValueChange={(v) =>
                    setNotificationSetting("sellSignals", v)
                  }
                  trackColor={{ false: colors.textDim, true: colors.positive }}
                />
              }
            />
          </>
        )}

        <SettingsRow
          label="Arbitrage Alerts"
          right={
            <Switch
              value={notifications.arbitrageAlerts}
              onValueChange={(v) =>
                setNotificationSetting("arbitrageAlerts", v)
              }
              trackColor={{ false: colors.textDim, true: colors.positive }}
            />
          }
        />
        {notifications.arbitrageAlerts && (
          <SettingsRow
            label="  Min Profit"
            right={
              <View style={{ flexDirection: "row", gap: 4 }}>
                {PROFIT_OPTIONS.map((val, i) => (
                  <Pressable
                    key={val}
                    onPress={() =>
                      setNotificationSetting("minProfitThreshold", val)
                    }
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 6,
                      backgroundColor:
                        notifications.minProfitThreshold === val
                          ? colors.surfaceElevated
                          : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        color:
                          notifications.minProfitThreshold === val
                            ? colors.textPrimary
                            : colors.textMuted,
                        fontWeight:
                          notifications.minProfitThreshold === val
                            ? "600"
                            : "400",
                      }}
                    >
                      {PROFIT_LABELS[i]}
                    </Text>
                  </Pressable>
                ))}
              </View>
            }
          />
        )}

        <SettingsRow
          label="Prediction Changes"
          right={
            <Switch
              value={notifications.predictionChanges}
              onValueChange={(v) =>
                setNotificationSetting("predictionChanges", v)
              }
              trackColor={{ false: colors.textDim, true: colors.positive }}
            />
          }
        />

        {/* Watchlist */}
        <Text
          style={{ ...typography.sectionLabel, marginTop: 32, marginBottom: 12 }}
        >
          Watchlist
        </Text>
        {watchlistCoins.map((coin) => (
          <Pressable
            key={coin.id}
            onPress={() => removeFromWatchlist(coin.id)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: colors.divider,
            }}
          >
            <CoinIcon ticker={coin.ticker} size={32} />
            <Text style={typography.rowTitle}>{coin.name}</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>
              {coin.ticker}
            </Text>
            <Text
              style={{
                marginLeft: "auto",
                fontSize: 12,
                color: colors.negative,
              }}
            >
              Remove
            </Text>
          </Pressable>
        ))}
        {watchlistCoins.length === 0 && (
          <Text style={{ fontSize: 13, color: colors.textMuted, paddingVertical: 14 }}>
            No coins in watchlist
          </Text>
        )}

        {/* About */}
        <Text
          style={{ ...typography.sectionLabel, marginTop: 32, marginBottom: 12 }}
        >
          About
        </Text>
        <SettingsRow
          label="Version"
          right={
            <Text style={{ fontSize: 13, color: colors.textMuted }}>
              {Constants.expoConfig?.version ?? "1.0.0"}
            </Text>
          }
        />
        <Pressable
          onPress={() => Linking.openURL("mailto:support@cryptopulse.app")}
        >
          <SettingsRow
            label="Support"
            right={
              <Text style={{ fontSize: 13, color: colors.textMuted }}>›</Text>
            }
          />
        </Pressable>
        <SettingsRow
          label="Terms of Service"
          right={
            <Text style={{ fontSize: 13, color: colors.textMuted }}>›</Text>
          }
        />
        <SettingsRow
          label="Privacy Policy"
          right={
            <Text style={{ fontSize: 13, color: colors.textMuted }}>›</Text>
          }
        />

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
