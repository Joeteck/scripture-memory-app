import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme, type } from "@/theme";

/**
 * The app's one signature flourish: a small wax-seal-style badge marking
 * the day a verse was mastered. Reserved for this single moment so it
 * stays meaningful instead of decorative.
 */
export function Seal({ date }: { date: string }) {
  const theme = useTheme();
  const day = new Date(date + "T00:00:00").getDate();

  return (
    <View style={[styles.seal, { backgroundColor: theme.masteredSoft, borderColor: theme.mastered }]}>
      <Text style={[type.verseReference, { color: theme.mastered }]}>{day}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  seal: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
});
