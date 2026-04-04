import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  ArrowUpRight,
  Calendar,
  IndianRupee,
  Sparkles,
  Users,
} from "lucide-react-native";
import { StatusBadge } from "./StatusBadge";
import type { Job } from "../types/cfms";
import { fonts, palette, radii, shadows } from "../theme/theme";

export const JobCard = ({
  job,
  onPress,
}: {
  job: Job;
  onPress: () => void;
}) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
    <View style={styles.topRow}>
      <View style={styles.categoryPill}>
        <Sparkles size={12} color={palette.primary} strokeWidth={2.2} />
        <Text style={styles.categoryText}>Campus Project</Text>
      </View>
      <StatusBadge status={job.status} />
    </View>

    <Text numberOfLines={2} style={styles.title}>
      {job.title}
    </Text>
    <Text numberOfLines={3} style={styles.description}>
      {job.description}
    </Text>

    <View style={styles.skills}>
      {job.skills.slice(0, 3).map((skill) => (
        <View key={skill} style={styles.skillChip}>
          <Text style={styles.skillLabel}>{skill}</Text>
        </View>
      ))}
      {job.skills.length > 3 ? (
        <View style={styles.extraChip}>
          <Text style={styles.extraLabel}>+{job.skills.length - 3}</Text>
        </View>
      ) : null}
    </View>

    <View style={styles.footer}>
      <View style={styles.metaGroup}>
        <View style={styles.metaItem}>
          <IndianRupee size={12} color={palette.primary} strokeWidth={2.2} />
          <Text style={styles.metaText}>₹{job.budget}</Text>
        </View>
        <View style={styles.metaItem}>
          <Calendar size={12} color={palette.mutedForeground} strokeWidth={2} />
          <Text style={styles.metaText}>{job.deadline}</Text>
        </View>
        <View style={styles.metaItem}>
          <Users size={12} color={palette.mutedForeground} strokeWidth={2} />
          <Text style={styles.metaText}>{job.applicantsCount}</Text>
        </View>
      </View>

      <View style={styles.viewButton}>
        <Text style={styles.viewLabel}>Open</Text>
        <ArrowUpRight size={14} color={palette.accent} strokeWidth={2.4} />
      </View>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    padding: 20,
    gap: 14,
    ...shadows.card,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  categoryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    backgroundColor: "rgba(231, 201, 140, 0.09)",
    borderWidth: 1,
    borderColor: "rgba(231, 201, 140, 0.16)",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: palette.primary,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.8,
    color: palette.foreground,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.secondaryForeground,
  },
  skills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillChip: {
    borderRadius: radii.sm,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  skillLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: palette.secondaryForeground,
  },
  extraChip: {
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  extraLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: palette.mutedForeground,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    paddingTop: 4,
  },
  metaGroup: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.04)",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  metaText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: palette.secondaryForeground,
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(121, 167, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(121, 167, 255, 0.14)",
  },
  viewLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: palette.accent,
  },
});
