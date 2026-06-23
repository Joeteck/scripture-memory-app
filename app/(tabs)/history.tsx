import React, { useMemo } from "react";
import { View, Text, SectionList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, type } from "@/theme";
import { useAuth } from "@/hooks/useAuth";
import { useVerses } from "@/hooks/useVerses";
import { Seal } from "@/components/Seal";
import { Verse } from "@/types";

function groupByDate(verses: Verse[]) {
  const byDate: Record<string, Verse[]> = {};
  for (const v of verses) {
    const key = v.date_mastered ?? "Unknown";
    byDate[key] = byDate[key] ?? [];
    byDate[key].push(v);
  }
  return Object.entries(byDate)
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, data]) => ({ title: date, data }));
}

export default function History() {
  const theme = useTheme();
  const { user } = useAuth();
  const { mastered, loading, refresh } = useVerses(user?.id ?? null);
  const sections = useMemo(() => groupByDate(mastered), [mastered]);

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }]} edges={["top"]}>
      <View style={styles.headerWrap}>
        <Text style={[type.sectionLabel, { color: theme.textSecondary }]}>Mastered</Text>
        <Text style={[type.screenTitle, { color: theme.text, marginTop: 4 }]}>History</Text>
      </View>

      <SectionList
        contentContainerStyle={styles.content}
        sections={sections}
        keyExtractor={(item) => item.id}
        refreshing={loading}
        onRefresh={refresh}
        renderSectionHeader={({ section }) => (
          <Text style={[type.sectionLabel, { color: theme.textSecondary, marginTop: 20, marginBottom: 8 }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: theme.border }]}>
            <Seal date={item.date_mastered ?? item.date_started} />
            <View style={styles.rowText}>
              <Text style={[type.verseReference, { color: theme.text }]}>{item.reference}</Text>
              <Text style={[type.caption, { color: theme.textSecondary }]} numberOfLines={1}>
                {item.content}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={{ color: theme.textSecondary, marginTop: 20 }}>
            Nothing mastered yet — finish a verse in the Today tab and it'll show up here.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerWrap: { paddingHorizontal: 20, paddingTop: 4 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, gap: 14 },
  rowText: { flex: 1 },
});
