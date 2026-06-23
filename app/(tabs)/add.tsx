import React, { useState } from "react";
import { View, Text, TextInput, ScrollView, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, type } from "@/theme";
import { useAuth } from "@/hooks/useAuth";
import { useVerses } from "@/hooks/useVerses";
import { PrimaryButton } from "@/components/PrimaryButton";
import { CategoryPill } from "@/components/CategoryPill";

const INTERVALS = [
  { label: "15 min", minutes: 15 },
  { label: "30 min", minutes: 30 },
  { label: "1 hr", minutes: 60 },
  { label: "2 hr", minutes: 120 },
];

export default function AddVerse() {
  const theme = useTheme();
  const { user } = useAuth();
  const { categories, addVerse } = useVerses(user?.id ?? null);

  const [reference, setReference] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [interval, setIntervalMinutes] = useState(60);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!reference.trim()) {
      Alert.alert("Add a reference", 'Try something like "John 1:1" or "Romans 8:28".');
      return;
    }
    setLoading(true);
    try {
      await addVerse({
        reference: reference.trim(),
        categoryId,
        reminderIntervalMinutes: interval,
      });
      setReference("");
      Alert.alert("Added", `${reference.trim()} is in today's queue and reminders are scheduled.`);
    } catch (e: any) {
      Alert.alert("Couldn't add that verse", e.message ?? "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }]} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[type.sectionLabel, { color: theme.textSecondary }]}>New verse</Text>
        <Text style={[type.screenTitle, { color: theme.text, marginTop: 4, marginBottom: 24 }]}>
          Add to today
        </Text>

        <Text style={[type.body, { color: theme.text, marginBottom: 8 }]}>Reference</Text>
        <TextInput
          placeholder="John 1:1"
          placeholderTextColor={theme.textSecondary}
          value={reference}
          onChangeText={setReference}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
        />

        <Text style={[type.body, { color: theme.text, marginBottom: 8, marginTop: 16 }]}>Category</Text>
        <View style={styles.row}>
          {categories.map((c) => (
            <CategoryPill
              key={c.id}
              label={c.name}
              color={c.color}
              selected={categoryId === c.id}
              onPress={() => setCategoryId(categoryId === c.id ? null : c.id)}
            />
          ))}
          {categories.length === 0 && (
            <Text style={{ color: theme.textSecondary }}>
              No categories yet — add one from the Categories tab.
            </Text>
          )}
        </View>

        <Text style={[type.body, { color: theme.text, marginBottom: 8, marginTop: 16 }]}>
          Reminder interval
        </Text>
        <View style={styles.row}>
          {INTERVALS.map((opt) => (
            <CategoryPill
              key={opt.minutes}
              label={opt.label}
              color={theme.accent}
              selected={interval === opt.minutes}
              onPress={() => setIntervalMinutes(opt.minutes)}
            />
          ))}
        </View>

        <PrimaryButton label="Add verse" onPress={submit} loading={loading} style={{ marginTop: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  input: { borderWidth: 1, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, fontSize: 16 },
  row: { flexDirection: "row", flexWrap: "wrap" },
});
