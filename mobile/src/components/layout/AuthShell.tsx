import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "../ui/Card";
import { Reveal } from "../ui/Reveal";
import { ConnectionBadge } from "./ConnectionBadge";
import { GradientBackground } from "./GradientBackground";
import { fonts, palette, radii } from "../../theme/theme";

export const AuthShell = ({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
      >
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 18) + 28 },
          ]}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
        >
          <Reveal>
            <View style={[styles.headerRow, { paddingTop: Math.max(insets.top, 10) + 6 }]}>
              <Pressable
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <ArrowLeft size={20} color={palette.foreground} strokeWidth={2} />
              </Pressable>
              <ConnectionBadge />
            </View>
          </Reveal>

          <Reveal delay={50}>
            <View style={styles.hero}>
              <View style={styles.heroBadge}>
                <ShieldCheck size={14} color={palette.primary} strokeWidth={2.2} />
                <Text style={styles.heroBadgeText}>Secure Campus Access</Text>
              </View>
              <Text style={styles.heroTitle}>Campus Freelance{`\n`}Workspaces</Text>
              <Text style={styles.heroSubtitle}>
                Clean collaboration for student teams, premium enough for real delivery.
              </Text>
              <View style={styles.heroTrail}>
                <Sparkles size={14} color={palette.accent} strokeWidth={2.2} />
                <Text style={styles.heroTrailText}>Fast onboarding. Live status. One system.</Text>
              </View>
            </View>
          </Reveal>

          <Reveal delay={110}>
            <Card variant="elevated" style={styles.formCard}>
              <View style={styles.formHeader}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
              </View>
              <View style={styles.formContent}>{children}</View>
              {footer ? <View style={styles.footer}>{footer}</View> : null}
            </Card>
          </Reveal>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    gap: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  hero: {
    gap: 14,
  },
  heroBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(231, 201, 140, 0.18)",
    backgroundColor: "rgba(231, 201, 140, 0.08)",
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  heroBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: palette.primary,
  },
  heroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -1.4,
    color: palette.foreground,
  },
  heroSubtitle: {
    maxWidth: 320,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: palette.mutedForeground,
  },
  heroTrail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heroTrailText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: palette.secondaryForeground,
  },
  formCard: {
    flex: 1,
  },
  formHeader: {
    gap: 8,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -1,
    color: palette.foreground,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: palette.mutedForeground,
  },
  formContent: {
    marginTop: 28,
    gap: 20,
  },
  footer: {
    marginTop: 24,
  },
});
