import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react-native";
import { Button } from "../components/ui/Button";
import { Reveal } from "../components/ui/Reveal";
import { ConnectionBadge } from "../components/layout/ConnectionBadge";
import { GradientBackground } from "../components/layout/GradientBackground";
import { fonts, palette, radii, shadows } from "../theme/theme";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Intro">;

const highlights = [
  {
    icon: Workflow,
    title: "One operational flow",
    description: "Jobs, proposals, chat, and approvals stay in one calm workspace.",
    color: palette.accent,
  },
  {
    icon: ShieldCheck,
    title: "Verified student access",
    description: "OTP onboarding keeps the network trusted and campus-native.",
    color: palette.primary,
  },
  {
    icon: Zap,
    title: "Fast by default",
    description: "Premium motion and clear decisions without heavy UI or lag.",
    color: palette.success,
  },
] as const;

export const IntroScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <GradientBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 12) + 4,
            paddingBottom: Math.max(insets.bottom, 20) + 24,
          },
        ]}
      >
        <Reveal>
          <View style={styles.badgeRow}>
            <ConnectionBadge />
          </View>
        </Reveal>

        <Reveal delay={40}>
          <View style={styles.hero}>
            <View style={styles.heroTop}>
              <View style={styles.brandMark}>
                <GraduationCap size={30} color={palette.accentForeground} strokeWidth={2.4} />
              </View>
              <View style={styles.heroTag}>
                <Sparkles size={13} color={palette.primary} strokeWidth={2.2} />
                <Text style={styles.heroTagText}>Premium campus freelance OS</Text>
              </View>
            </View>

            <Text style={styles.heroTitle}>Campus talent.{`\n`}Polished delivery.</Text>
            <Text style={styles.heroSubtitle}>
              A premium mobile workspace for students to post projects, win work, and ship it
              smoothly.
            </Text>

            <View style={styles.heroStats}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>Live</Text>
                <Text style={styles.statLabel}>status sync</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>Fast</Text>
                <Text style={styles.statLabel}>proposal flow</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>Clean</Text>
                <Text style={styles.statLabel}>delivery UX</Text>
              </View>
            </View>
          </View>
        </Reveal>

        <Reveal delay={90}>
          <View style={styles.highlightList}>
            {highlights.map((item) => (
              <View key={item.title} style={styles.highlightCard}>
                <View style={[styles.highlightIcon, { backgroundColor: `${item.color}1A` }]}>
                  <item.icon size={18} color={item.color} strokeWidth={2.3} />
                </View>
                <View style={styles.highlightContent}>
                  <Text style={styles.highlightTitle}>{item.title}</Text>
                  <Text style={styles.highlightDescription}>{item.description}</Text>
                </View>
              </View>
            ))}
          </View>
        </Reveal>

        <Reveal delay={130}>
          <View style={styles.actions}>
            <Button onPress={() => navigation.navigate("Login")} size="lg" variant="accent">
              Sign In
              <ArrowRight size={18} color={palette.accentForeground} strokeWidth={2.4} />
            </Button>

            <Pressable style={styles.registerLink} onPress={() => navigation.navigate("Register")}>
              <Text style={styles.registerText}>New here?</Text>
              <Text style={styles.registerAction}>Create an account</Text>
            </Pressable>
          </View>
        </Reveal>
      </ScrollView>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    minHeight: "100%",
    gap: 18,
  },
  badgeRow: {
    alignItems: "flex-end",
    paddingTop: 8,
  },
  hero: {
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(14, 20, 36, 0.78)",
    padding: 24,
    gap: 18,
    ...shadows.card,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  brandMark: {
    width: 66,
    height: 66,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.lg,
    borderCurve: "continuous",
    backgroundColor: palette.accent,
  },
  heroTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(231, 201, 140, 0.18)",
    backgroundColor: "rgba(231, 201, 140, 0.08)",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  heroTagText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: palette.primary,
  },
  heroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1.8,
    color: palette.foreground,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: palette.secondaryForeground,
  },
  heroStats: {
    flexDirection: "row",
    gap: 10,
  },
  stat: {
    flex: 1,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 14,
    gap: 4,
  },
  statValue: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    color: palette.foreground,
  },
  statLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: palette.mutedForeground,
  },
  highlightList: {
    gap: 12,
  },
  highlightCard: {
    flexDirection: "row",
    gap: 14,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 16,
    ...shadows.sm,
  },
  highlightIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.sm,
    borderCurve: "continuous",
  },
  highlightContent: {
    flex: 1,
    gap: 4,
  },
  highlightTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: palette.foreground,
  },
  highlightDescription: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: palette.mutedForeground,
  },
  actions: {
    marginTop: "auto",
    paddingTop: 10,
    gap: 16,
  },
  registerLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  registerText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  registerAction: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.primary,
  },
});
