import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AlertTriangle, CheckCircle2, Clock, LockKeyhole, Mail, Sparkles, UserRound } from "lucide-react-native";
import { AuthShell } from "../components/layout/AuthShell";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { useAuth } from "../context/AuthContext";
import { fonts, palette, radii, shadows } from "../theme/theme";
import type { RootStackParamList } from "../navigation/types";

type Step = "info" | "otp" | "success";
type Props = NativeStackScreenProps<RootStackParamList, "Register">;

export const RegisterScreen = ({ navigation }: Props) => {
  const [step, setStep] = useState<Step>("info");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [devOtpHint, setDevOtpHint] = useState("");
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { sendRegistrationOtp, verifyRegistrationOtp } = useAuth();

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        globalThis.clearInterval(timerRef.current);
      }
    };
  }, []);

  const startCountdown = (seconds: number) => {
    if (timerRef.current) {
      globalThis.clearInterval(timerRef.current);
    }

    setCountdown(seconds);
    timerRef.current = globalThis.setInterval(() => {
      setCountdown((current) => {
        if (current <= 1) {
          if (timerRef.current) {
            globalThis.clearInterval(timerRef.current);
          }
          return 0;
        }
        return current - 1;
      });
    }, 1000);
  };

  const requestOtp = async () => {
    const result = await sendRegistrationOtp(name, email, password);
    setDevOtpHint(result.devOtp ? `Development OTP: ${result.devOtp}` : "");
    startCountdown(result.resendAfter);
  };

  const handleSendOtp = async () => {
    setError("");

    if (!name || !email || !password || !confirmPassword) {
      setError("All fields are required");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await requestOtp();
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError("");

    if (otp.length < 6) {
      setError("Enter the 6-digit code");
      return;
    }

    setLoading(true);
    try {
      await verifyRegistrationOtp(email, otp);
      setStep("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setError("");
    setLoading(true);
    try {
      await requestOtp();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (step === "otp") {
      return (
        <>
          <View style={styles.centered}>
            <View style={styles.otpIconWrap}>
              <Mail size={26} color={palette.accent} strokeWidth={2} />
            </View>
            <Text style={styles.otpHeading}>Verify your email</Text>
            <Text style={styles.otpDescription}>
              Enter the 6-digit code sent to{"\n"}
              <Text style={styles.otpEmail}>{email}</Text>
            </Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <View style={styles.errorIcon}>
                <AlertTriangle size={18} color={palette.destructive} strokeWidth={2} />
              </View>
              <View style={styles.errorContent}>
                <Text style={styles.errorLabel}>Verification failed</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            </View>
          ) : null}

          {devOtpHint ? (
            <View style={styles.devOtpBox}>
              <Text style={styles.devOtpLabel}>Development Mode</Text>
              <Text style={styles.devOtpValue}>{devOtpHint}</Text>
            </View>
          ) : null}

          <TextField
            placeholder="000000"
            keyboardType="number-pad"
            autoFocus
            maxLength={6}
            value={otp}
            onChangeText={(value) => setOtp(value.replace(/\D/g, ""))}
            style={styles.otpInput}
          />

          <Button onPress={handleVerifyOtp} loading={loading} size="lg">
            Verify & Continue
          </Button>

          {countdown > 0 ? (
            <View style={styles.countdownBox}>
              <Clock size={14} color={palette.mutedForeground} strokeWidth={2} />
              <Text style={styles.countdownText}>Resend available in {countdown}s</Text>
            </View>
          ) : (
            <Text style={styles.resendButton} onPress={resendOtp}>
              Resend verification code
            </Text>
          )}
        </>
      );
    }

    if (step === "success") {
      return (
        <View style={styles.successWrap}>
          <View style={styles.successIcon}>
            <Sparkles size={38} color={palette.success} strokeWidth={2} />
          </View>
          <Text style={styles.successTitle}>Account Ready</Text>
          <Text style={styles.successText}>
            Your CFMS account is verified and ready. Start exploring campus freelance opportunities.
          </Text>
          <Button onPress={() => navigation.navigate("Login")} size="lg" variant="accent">
            Continue to Sign In
          </Button>
        </View>
      );
    }

    return (
      <>
        {error ? (
          <View style={styles.errorBox}>
            <View style={styles.errorIcon}>
              <AlertTriangle size={18} color={palette.destructive} strokeWidth={2} />
            </View>
            <View style={styles.errorContent}>
              <Text style={styles.errorLabel}>Registration failed</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          </View>
        ) : null}

        <TextField
          label="Full Name"
          placeholder="John Doe"
          value={name}
          onChangeText={setName}
          leftIcon={<UserRound size={18} color={palette.mutedForeground} strokeWidth={2} />}
        />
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
          placeholder="Minimum 6 characters"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          leftIcon={<LockKeyhole size={18} color={palette.mutedForeground} strokeWidth={2} />}
        />
        <TextField
          label="Confirm Password"
          placeholder="Re-enter password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          leftIcon={<LockKeyhole size={18} color={palette.mutedForeground} strokeWidth={2} />}
        />
        <Button onPress={handleSendOtp} loading={loading} size="lg">
          Send Verification Code
        </Button>
      </>
    );
  };

  return (
    <AuthShell
      title={step === "info" ? "Join CFMS" : step === "otp" ? "Verify Email" : "Welcome!"}
      subtitle={
        step === "info"
          ? "Create your account to access the campus freelance marketplace."
          : step === "otp"
            ? "One more step to secure your account."
            : "You're all set to start using CFMS."
      }
      footer={
        step === "info" ? (
          <Pressable
            style={styles.loginLink}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.footerText}>Already have an account?</Text>
            <Text style={styles.footerLink}> Sign in</Text>
          </Pressable>
        ) : null
      }
    >
      {renderContent()}
    </AuthShell>
  );
};

const styles = StyleSheet.create({
  // Error display
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255, 131, 153, 0.28)",
    backgroundColor: palette.destructiveSoft,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  errorIcon: {
    marginTop: 1,
  },
  errorContent: {
    flex: 1,
    gap: 2,
  },
  errorLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: palette.destructive,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: palette.destructive,
    opacity: 0.9,
  },
  // Dev OTP box
  devOtpBox: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(121, 167, 255, 0.22)",
    backgroundColor: "rgba(121, 167, 255, 0.08)",
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 6,
  },
  devOtpLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: palette.primary,
  },
  devOtpValue: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    letterSpacing: 2,
    color: palette.foreground,
  },
  // Footer styles
  footerText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
    textAlign: "center",
  },
  footerLink: {
    fontFamily: fonts.bodyBold,
    color: palette.accent,
  },
  // Countdown display
  countdownBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radii.md,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  countdownText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: palette.mutedForeground,
  },
  resendButton: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.accent,
    textAlign: "center",
    paddingVertical: 8,
  },
  // OTP step styles
  centered: {
    alignItems: "center",
    gap: 10,
  },
  otpIconWrap: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    backgroundColor: "rgba(121, 167, 255, 0.12)",
    marginBottom: 8,
  },
  otpHeading: {
    fontFamily: fonts.displayBold,
    fontSize: 24,
    letterSpacing: -0.5,
    color: palette.foreground,
    textAlign: "center",
  },
  otpDescription: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.mutedForeground,
    textAlign: "center",
  },
  otpEmail: {
    fontFamily: fonts.bodyBold,
    color: palette.foreground,
  },
  otpInput: {
    fontFamily: fonts.mono,
    fontSize: 28,
    letterSpacing: 12,
    textAlign: "center",
  },
  // Success step
  successWrap: {
    alignItems: "center",
    gap: 18,
    paddingVertical: 12,
  },
  successIcon: {
    width: 88,
    height: 88,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 44,
    backgroundColor: palette.successSoft,
    ...shadows.card,
  },
  successTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    letterSpacing: -0.5,
    color: palette.foreground,
  },
  successText: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: palette.mutedForeground,
    textAlign: "center",
    maxWidth: 280,
  },
  loginLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
});
