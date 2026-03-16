import React from "react";
import { Text, Pressable, ScrollView } from "react-native";
import { colors } from "../theme/tokens";

interface FilterChipsProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
}

export function FilterChips({ options, selected, onSelect }: FilterChipsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }} contentContainerStyle={{ gap: 8 }}>
      {options.map((option) => {
        const isActive = option === selected;
        return (
          <Pressable key={option} onPress={() => onSelect(option)}>
            <Text style={{ fontSize: 13, fontWeight: isActive ? "600" : "400", color: isActive ? colors.textPrimary : colors.textMuted, paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, backgroundColor: isActive ? colors.surfaceElevated : "transparent", overflow: "hidden" }}>{option}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
