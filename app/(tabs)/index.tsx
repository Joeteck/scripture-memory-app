import React, { useMemo } from "react";
import { View, ScrollView, RefreshControl, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, type } from "@/theme";
import { Text } from "react-native";
import { useAuth } from "@/hooks/useAuth";
import { useVerses } from "@/hooks/useVerses";
import { SwipeDeck } from "@/components/SwipeDeck";

export default function Today() {
  const theme = useTheme();
  const { user } = useAuth();
  const { learning, categories, loading, refresh, markStatus } = useVerses(user?.id ?? null);

  const categoriesById = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories]
  );

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }]} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <Text style={[type.sectionLabel, { color: theme.textSecondary }]}>Today</Text>
        <Text style={[type.screenTitle, { color: theme.text, marginTop: 4, marginBottom: 20 }]}>
          Memorize
        </Text>

        <SwipeDeck
          verses={learning}
          categoriesById={categoriesById}
          onMastered={(v) => markStatus(v.id, "mastered")}
          onSkip={() => {}}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
});
