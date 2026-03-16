import React from "react";
import { View, Text, Pressable } from "react-native";
import { colors } from "../theme/tokens";
import type { TimeRange } from "../types";

const TIME_OPTIONS: { label: string; value: TimeRange }[] = [
  { label: "1H", value: "1h" },
  { label: "1D", value: "1d" },
  { label: "1W", value: "1w" },
  { label: "1M", value: "1m" },
  { label: "1Y", value: "1y" },
  { label: "All", value: "all" },
];

interface TimePillsProps {
  selected: TimeRange;
  onSelect: (range: TimeRange) => void;
}

export function TimePills({ selected, onSelect }: TimePillsProps) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "center", gap: 4, marginBottom: 20 }}>
      {TIME_OPTIONS.map(({ label, value }) => {
        const isActive = value === selected;
        return (
          <Pressable key={value} onPress={() => onSelect(value)} style={{ paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8, backgroundColor: isActive ? colors.surfaceElevated : "transparent" }}>
            <Text style={{ fontSize: 12, fontWeight: isActive ? "600" : "400", color: isActive ? colors.textPrimary : colors.textMuted }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
