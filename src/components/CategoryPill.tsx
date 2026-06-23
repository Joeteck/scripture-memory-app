import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { type } from "@/theme";

interface Props {
  label: string;
  color?: string;
  selected?: boolean;
  onPress?: () => void;
}

export function CategoryPill({ label, color = "#3D4B8C", selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pill,
        {
          backgroundColor: selected ? color : "transparent",
          borderColor: color,
        },
      ]}
    >
      <Text style={[type.caption, { color: selected ? "#FFFFFF" : color, fontWeight: "600" }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
});
