import React from "react";
import { View, Text, Pressable } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";
import { colors } from "../theme/tokens";

function ErrorIcon() {
  return (
    <Svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={colors.textMuted} strokeWidth={2}>
      <Circle cx="12" cy="12" r="10" />
      <Line x1="12" y1="8" x2="12" y2="12" />
      <Line x1="12" y1="16" x2="12.01" y2="16" />
    </Svg>
  );
}

interface ErrorStateProps {
  onRetry: () => void;
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 80 }}>
      <View style={{ marginBottom: 16 }}><ErrorIcon /></View>
      <Text style={{ fontSize: 15, color: colors.textMuted, marginBottom: 16 }}>Something went wrong</Text>
      <Pressable onPress={onRetry} style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: colors.surfaceElevated, borderRadius: 10 }}>
        <Text style={{ fontSize: 14, color: colors.textPrimary, fontWeight: "600" }}>Try Again</Text>
      </Pressable>
    </View>
  );
}
