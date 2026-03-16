import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors } from "../theme/tokens";

interface SegmentedControlProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
}

export function SegmentedControl({ options, selected, onSelect }: SegmentedControlProps) {
  return (
    <View style={{ flexDirection: "row", backgroundColor: colors.surface, borderRadius: 10, padding: 2, marginBottom: 20 }}>
      {options.map((option) => {
        const isActive = option === selected;
        return (
          <Pressable key={option} onPress={() => onSelect(option)} style={{ flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: isActive ? colors.surfaceElevated : "transparent", alignItems: "center" }}>
            <Text style={{ fontSize: 13, fontWeight: isActive ? "600" : "400", color: isActive ? colors.textPrimary : colors.textMuted }}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
