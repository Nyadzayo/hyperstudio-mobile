import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors } from "../theme/tokens";

interface EmptyStateProps {
  icon?: React.ReactNode;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 80 }}>
      {icon && <View style={{ marginBottom: 16 }}>{icon}</View>}
      <Text style={{ fontSize: 15, color: colors.textMuted, marginBottom: 16 }}>{message}</Text>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: colors.surfaceElevated, borderRadius: 10 }}>
          <Text style={{ fontSize: 14, color: colors.textPrimary, fontWeight: "600" }}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}
