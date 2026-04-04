import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  FolderKanban,
  IndianRupee,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  Zap,
} from "lucide-react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../components/layout/AppShell";
import { JobCard } from "../components/JobCard";
import { Card } from "../components/ui/Card";
import { Reveal } from "../components/ui/Reveal";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { Job } from "../types/cfms";
import { fonts, palette, radii } from "../theme/theme";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Dashboard">;

const StatCard = ({
  icon,
  label,
  value,
  accentColor,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accentColor: string;
  note?: string;
}) => (
  <View style={[styles.statCard, { borderColor: `${accentColor}30` }]}>
    <View style={[styles.statIcon, { backgroundColor: `${accentColor}18` }]}>{icon}</View>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
    {note ? <Text style={styles.statNote}>{note}</Text> : null}
  </View>
);

export const DashboardScreen = ({ navigation }: Props) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState<Record<string, number>>({});
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.dashboard.summary();
        if (!active) return;
        setStats(data.stats);
        setRecentJobs(data.recentJobs || []);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load dashboard");
      } finally {
        if (active) setLoading(false);
      }
    };

    load().catch(() => null);

    return () => {
      active = false;
    };
  }, [user?.role]);

  const isPoster = user?.role === "poster";

  const statCards = useMemo(
    () =>
      isPoster
        ? [
            {
              icon: <BriefcaseBusiness size={18} color={palette.accent} strokeWidth={2.3} />,
              label: "Jobs Posted",
              value: String(stats.jobsPosted || 0),
              accentColor: palette.accent,
              note: "Listings currently under management",
            },
            {
              icon: <FileText size={18} color={palette.primary} strokeWidth={2.3} />,
              label: "Proposals",
              value: String(stats.proposalsCount || 0),
              accentColor: palette.primary,
              note: "Incoming pitches from freelancers",
            },
            {
              icon: <TriangleAlert size={18} color={palette.warning} strokeWidth={2.3} />,
              label: "Active",
              value: String(stats.active || 0),
              accentColor: palette.warning,
              note: "Projects currently in motion",
            },
            {
              icon: <CheckCircle2 size={18} color={palette.success} strokeWidth={2.3} />,
              label: "Completed",
              value: String(stats.completed || 0),
              accentColor: palette.success,
              note: "Closed workspaces and approvals",
            },
          ]
        : [
            {
              icon: <BriefcaseBusiness size={18} color={palette.accent} strokeWidth={2.3} />,
              label: "Open Jobs",
              value: String(stats.availableJobs || 0),
              accentColor: palette.accent,
              note: "Projects ready to apply for",
            },
            {
              icon: <FileText size={18} color={palette.primary} strokeWidth={2.3} />,
              label: "My Proposals",
              value: String(stats.myProposals || 0),
              accentColor: palette.primary,
              note: "Active conversations with posters",
            },
            {
              icon: <TrendingUp size={18} color={palette.warning} strokeWidth={2.3} />,
              label: "Active Gigs",
              value: String(stats.activeGigs || 0),
              accentColor: palette.warning,
              note: "Live work currently shipping",
            },
            {
              icon: <IndianRupee size={18} color={palette.success} strokeWidth={2.3} />,
              label: "Earned",
              value: `₹${stats.earned || 0}`,
              accentColor: palette.success,
              note: "Total from completed projects",
            },
          ],
    [isPoster, stats]
  );

  return (
    <AppShell title="Dashboard" activeKey="Dashboard">
      <Reveal>
        <View style={styles.hero}>
          <View style={styles.heroTag}>
            <Zap size={14} color={palette.primary} strokeWidth={2.2} />
            <Text style={styles.heroTagText}>Operations snapshot</Text>
          </View>

          <Text style={styles.heroTitle}>
            {isPoster ? "Run your campus projects" : "Keep your freelance work sharp"}
          </Text>
          <Text style={styles.heroSubtitle}>
            {isPoster
              ? "Track proposals, move accepted work into production, and keep delivery clean."
              : "Discover high-fit opportunities and move active gigs through a calmer workflow."}
          </Text>

          <View style={styles.heroFooter}>
            <View>
              <Text style={styles.heroUserLabel}>Signed in as</Text>
              <Text style={styles.heroUserName}>{user?.name || "Campus User"}</Text>
            </View>

            <View style={styles.heroActions}>
              <Pressable
                onPress={() => navigation.navigate(isPoster ? "CreateJob" : "Jobs")}
                style={({ pressed }) => [styles.heroActionPrimary, pressed && styles.pressed]}
              >
                <Text style={styles.heroActionPrimaryText}>
                  {isPoster ? "Post a job" : "Browse jobs"}
                </Text>
                <ArrowUpRight size={16} color={palette.primaryForeground} strokeWidth={2.3} />
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate("Workspace")}
                style={({ pressed }) => [styles.heroActionSecondary, pressed && styles.pressed]}
              >
                <FolderKanban size={16} color={palette.foreground} strokeWidth={2.2} />
                <Text style={styles.heroActionSecondaryText}>Workspace</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Reveal>

      {error ? (
        <Card variant="tinted">
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : null}

      <Reveal delay={60}>
        <View style={styles.statsGrid}>
          {statCards.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </View>
      </Reveal>

      <Reveal delay={110}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Sparkles size={16} color={palette.primary} strokeWidth={2.2} />
            <Text style={styles.sectionTitle}>{isPoster ? "Recent jobs" : "Recommended jobs"}</Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            {isPoster ? "Recent listings and their current demand." : "Fresh opportunities matching your role."}
          </Text>
        </View>
      </Reveal>

      {loading ? (
        <Card>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingDot} />
            <Text style={styles.mutedText}>Loading dashboard activity...</Text>
          </View>
        </Card>
      ) : recentJobs.length > 0 ? (
        <View style={styles.list}>
          {recentJobs.map((job, index) => (
            <Reveal key={job.id} delay={140 + index * 35}>
              <JobCard job={job} onPress={() => navigation.navigate("JobDetails", { id: job.id })} />
            </Reveal>
          ))}
        </View>
      ) : (
        <Card>
          <View style={styles.emptyState}>
            <BriefcaseBusiness size={30} color={palette.mutedForeground} strokeWidth={1.8} />
            <Text style={styles.emptyTitle}>No jobs available yet</Text>
            <Text style={styles.mutedText}>
              {isPoster
                ? "Post your first campus project to start receiving proposals."
                : "Check back shortly for new opportunities."}
            </Text>
          </View>
        </Card>
      )}
    </AppShell>
  );
};

const styles = StyleSheet.create({
  hero: {
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(16, 24, 42, 0.82)",
    padding: 24,
    gap: 18,
  },
  heroTag: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    backgroundColor: "rgba(231, 201, 140, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(231, 201, 140, 0.16)",
    paddingHorizontal: 14,
    paddingVertical: 9,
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
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -1.2,
    color: palette.foreground,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: palette.secondaryForeground,
  },
  heroFooter: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 18,
  },
  heroUserLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: palette.mutedForeground,
  },
  heroUserName: {
    marginTop: 4,
    fontFamily: fonts.display,
    fontSize: 20,
    color: palette.foreground,
  },
  heroActions: {
    flexDirection: "row",
    gap: 10,
  },
  heroActionPrimary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    backgroundColor: palette.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  heroActionPrimaryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: palette.primaryForeground,
  },
  heroActionSecondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  heroActionSecondaryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: palette.foreground,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: "48%",
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 18,
    gap: 10,
  },
  statIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
  },
  statLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: palette.mutedForeground,
  },
  statValue: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    color: palette.foreground,
  },
  statNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: palette.secondaryForeground,
  },
  errorText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: palette.destructive,
  },
  sectionHeader: {
    gap: 6,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: palette.foreground,
  },
  sectionSubtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  list: {
    gap: 14,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primary,
  },
  mutedText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.mutedForeground,
    textAlign: "center",
  },
  emptyState: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 18,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: palette.foreground,
  },
});
