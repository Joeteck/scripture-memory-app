import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";
import { useTheme, type } from "@/theme";
import { Category, Verse } from "@/types";

interface Props {
  verse: Verse;
  category?: Category | null;
}

export function VerseCard({ verse, category }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.headerRow}>
        <Text style={[type.verseReference, { color: theme.accent }]}>{verse.reference}</Text>
        <BlurView intensity={30} tint="light" style={styles.translationPill}>
          <Text style={[type.caption, { color: theme.textSecondary }]}>{verse.translation}</Text>
        </BlurView>
      </View>

      <Text style={[type.verseBody, { color: theme.text, marginTop: 18 }]}>{verse.content}</Text>

      <View style={styles.footerRow}>
        {category ? (
          <Text style={[type.caption, { color: theme.textSecondary }]}>{category.name}</Text>
        ) : (
          <View />
        )}
        <Text style={[type.caption, { color: theme.textSecondary }]}>
          Started {verse.date_started}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    minHeight: 280,
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  translationPill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    overflow: "hidden",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
  },
});
