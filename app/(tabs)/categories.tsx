import React, { useState } from "react";
import { View, Text, TextInput, FlatList, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, type } from "@/theme";
import { useAuth } from "@/hooks/useAuth";
import { useVerses } from "@/hooks/useVerses";
import { PrimaryButton } from "@/components/PrimaryButton";
import { CategoryPill } from "@/components/CategoryPill";

const SWATCHES = ["#3D4B8C", "#C98A3E", "#5B8266", "#A14B4B", "#6B7280"];

export default function Categories() {
  const theme = useTheme();
  const { user } = useAuth();
  const { categories, addCategory } = useVerses(user?.id ?? null);
  const [name, setName] = useState("");
  const [color, setColor] = useState(SWATCHES[0]);

  const submit = async () => {
    if (!name.trim()) return;
    try {
      await addCategory(name.trim(), color);
      setName("");
    } catch (e: any) {
      Alert.alert("Couldn't add category", e.message ?? "Please try again.");
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }]} edges={["top"]}>
      <View style={styles.content}>
        <Text style={[type.sectionLabel, { color: theme.textSecondary }]}>Organize</Text>
        <Text style={[type.screenTitle, { color: theme.text, marginTop: 4, marginBottom: 20 }]}>
          Categories
        </Text>

        <TextInput
          placeholder="e.g. Faith, Comfort, Promises"
          placeholderTextColor={theme.textSecondary}
          value={name}
          onChangeText={setName}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
        />

        <View style={styles.row}>
          {SWATCHES.map((c) => (
            <CategoryPill key={c} label=" " color={c} selected={color === c} onPress={() => setColor(c)} />
          ))}
        </View>

        <PrimaryButton label="Add category" onPress={submit} style={{ marginBottom: 24 }} />

        <FlatList
          data={categories}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <View style={[styles.catRow, { borderColor: theme.border }]}>
              <View style={[styles.dot, { backgroundColor: item.color }]} />
              <Text style={[type.body, { color: theme.text }]}>{item.name}</Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={{ color: theme.textSecondary }}>No categories yet.</Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20, flex: 1 },
  input: { borderWidth: 1, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, fontSize: 16, marginBottom: 12 },
  row: { flexDirection: "row", flexWrap: "wrap", marginBottom: 12 },
  catRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
});
