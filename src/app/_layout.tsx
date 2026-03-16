// src/app/_layout.tsx

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Svg, { Rect, Polyline, Polygon, Circle, Path } from "react-native-svg";
import { DashboardScreen } from "../screens/DashboardScreen";
import { MarketsScreen } from "../screens/MarketsScreen";
import { CoinDetailScreen } from "../screens/CoinDetailScreen";
import { SignalsScreen } from "../screens/SignalsScreen";
import { ArbitrageScreen } from "../screens/ArbitrageScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { colors } from "../theme/tokens";

const Tab = createBottomTabNavigator();
const MarketsStack = createNativeStackNavigator();

function MarketsStackScreen() {
  return (
    <MarketsStack.Navigator
      screenOptions={{ headerShown: false }}
    >
      <MarketsStack.Screen name="MarketsList" component={MarketsScreen} />
      <MarketsStack.Screen name="CoinDetail" component={CoinDetailScreen} />
    </MarketsStack.Navigator>
  );
}

function HomeIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Rect x="3" y="3" width="7" height="7" />
      <Rect x="14" y="3" width="7" height="7" />
      <Rect x="3" y="14" width="7" height="7" />
      <Rect x="14" y="14" width="7" height="7" />
    </Svg>
  );
}

function MarketsIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </Svg>
  );
}

function SignalsIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </Svg>
  );
}

function ArbitrageIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Polyline points="17 1 21 5 17 9" />
      <Path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <Polyline points="7 23 3 19 7 15" />
      <Path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </Svg>
  );
}

function SettingsIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
      <Circle cx="12" cy="12" r="3" />
      <Path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    </Svg>
  );
}

export default function RootLayout() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.background,
            borderTopColor: colors.divider,
            borderTopWidth: 1,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: { fontSize: 10, marginTop: 4 },
        }}
      >
        <Tab.Screen
          name="Home"
          component={DashboardScreen}
          options={{ tabBarIcon: ({ color }) => <HomeIcon color={color} /> }}
        />
        <Tab.Screen
          name="Markets"
          component={MarketsStackScreen}
          options={{ tabBarIcon: ({ color }) => <MarketsIcon color={color} /> }}
        />
        <Tab.Screen
          name="Signals"
          component={SignalsScreen}
          options={{ tabBarIcon: ({ color }) => <SignalsIcon color={color} /> }}
        />
        <Tab.Screen
          name="Arbitrage"
          component={ArbitrageScreen}
          options={{ tabBarIcon: ({ color }) => <ArbitrageIcon color={color} /> }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ tabBarIcon: ({ color }) => <SettingsIcon color={color} /> }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
