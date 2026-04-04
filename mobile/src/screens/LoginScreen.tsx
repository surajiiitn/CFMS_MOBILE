import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AlertTriangle, ArrowRight, LockKeyhole, Mail } from "lucide-react-native";
import { AuthShell } from "../components/layout/AuthShell";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { useAuth } from "../context/AuthContext";
import { fonts, palette, radii } from "../theme/theme";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export const LoginScreen = ({ navigation }: Props) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleSubmit = async () => {
    setError("");

    if (!email || !password) {
      setError("All fields are required");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue managing jobs, proposals, and workspace activity."
      footer={
        <Pressable
          style={styles.registerLink}
          onPress={() => navigation.navigate("Register")}
        >
          <Text style={styles.footerText}>New to CFMS?</Text>
          <View style={styles.registerButton}>
            <Text style={styles.registerButtonText}>Create account</Text>
            <ArrowRight size={14} color={palette.primary} strokeWidth={2.5} />
          </View>
        </Pressable>
      }
    >
      {error ? (
        <View style={styles.errorBox}>
          <AlertTriangle size={18} color={palette.destructive} strokeWidth={2} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <TextField
        label="College Email"
        placeholder="you@college.edu"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        value={email}
        onChangeText={setEmail}
        leftIcon={<Mail size={18} color={palette.mutedForeground} strokeWidth={2} />}
      />

      <TextField
        label="Password"
        placeholder="Enter your password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        leftIcon={<LockKeyhole size={18} color={palette.mutedForeground} strokeWidth={2} />}
      />

      <Button onPress={handleSubmit} loading={loading} size="lg">
        Sign In
      </Button>
    </AuthShell>
  );
};

const styles = StyleSheet.create({
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255, 131, 153, 0.28)",
    backgroundColor: palette.destructiveSoft,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    lineHeight: 18,
    color: palette.destructive,
  },
  registerLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  registerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  registerButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.primary,
  },
});
