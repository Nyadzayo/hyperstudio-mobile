import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors, typography } from "../theme/tokens";

interface SectionHeaderProps {
  title: string;
  onSeeAll?: () => void;
}

export function SectionHeader({ title, onSeeAll }: SectionHeaderProps) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
      <Text style={typography.sectionLabel}>{title}</Text>
      {onSeeAll && (
        <Pressable onPress={onSeeAll}>
          <Text style={{ fontSize: 13, color: colors.textMuted }}>See all</Text>
        </Pressable>
      )}
    </View>
  );
}
