import React from "react";
import { View, Text } from "react-native";
import { colors } from "../theme/tokens";

interface ConnectionBannerProps {
  visible: boolean;
}

export function ConnectionBanner({ visible }: ConnectionBannerProps) {
  if (!visible) return null;
  return (
    <View style={{ backgroundColor: colors.surface, paddingVertical: 8, paddingHorizontal: 16, alignItems: "center" }}>
      <Text style={{ fontSize: 13, color: colors.textMuted }}>Reconnecting...</Text>
    </View>
  );
}
