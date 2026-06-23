import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { useAuth } from "@/hooks/useAuth";
import { useTheme, type } from "@/theme";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function SignIn() {
  const theme = useTheme();
  const { signInWithPassword, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      const { error } = mode === "signin"
        ? await signInWithPassword(email.trim(), password)
        : await signUp(email.trim(), password);
      if (error) throw error;
    } catch (e: any) {
      setError(e.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.flex, { backgroundColor: theme.background }]}
    >
      <View style={styles.container}>
        <Text style={[type.screenTitle, { color: theme.text }]}>Scripture Memory</Text>
        <Text style={[type.body, { color: theme.textSecondary, marginTop: 8, marginBottom: 32 }]}>
          {mode === "signin" ? "Sign in to your queue." : "Create an account to start memorizing."}
        </Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={theme.textSecondary}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
        />

        {error ? <Text style={{ color: "#C0392B", marginBottom: 12 }}>{error}</Text> : null}

        <PrimaryButton
          label={mode === "signin" ? "Sign in" : "Create account"}
          onPress={submit}
          loading={loading}
        />

        <PrimaryButton
          label={mode === "signin" ? "New here? Create an account" : "Have an account? Sign in"}
          variant="ghost"
          onPress={() => setMode(mode === "signin" ? "signup" : "signin")}
          style={{ marginTop: 12 }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, justifyContent: "center", paddingHorizontal: 24 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 14,
    fontSize: 16,
  },
});
