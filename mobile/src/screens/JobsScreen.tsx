import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  BriefcaseBusiness,
  Filter,
  Search,
  SlidersHorizontal,
} from "lucide-react-native";
import { AppShell } from "../components/layout/AppShell";
import { JobCard } from "../components/JobCard";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Chip } from "../components/ui/Chip";
import { Reveal } from "../components/ui/Reveal";
import { TextField } from "../components/ui/TextField";
import { api } from "../lib/api";
import type { Job } from "../types/cfms";
import { fonts, palette, radii } from "../theme/theme";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Jobs">;

const statusFilters = ["All", "open", "assigned", "in-progress", "completed"] as const;

export const JobsScreen = ({ navigation }: Props) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let active = true;

    const loadJobs = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await api.jobs.list({
          search: search || undefined,
          status: statusFilter === "All" ? undefined : statusFilter,
          skills: selectedSkills.length ? selectedSkills.join(",") : undefined,
          page,
          limit: 12,
        });

        if (!active) return;
        setJobs(data.items);
        setTotalPages(data.pagination.totalPages || 1);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load jobs");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadJobs().catch(() => null);
    return () => {
      active = false;
    };
  }, [search, selectedSkills, statusFilter, page]);

  useEffect(() => {
    setPage(1);
  }, [search, selectedSkills, statusFilter]);

  const allSkills = useMemo(() => {
    const skillSet = new Set<string>();
    jobs.forEach((job) => job.skills.forEach((skill) => skillSet.add(skill)));
    return Array.from(skillSet);
  }, [jobs]);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((item) => item !== skill) : [...prev, skill]
    );
  };

  const activeFilterCount = (statusFilter !== "All" ? 1 : 0) + selectedSkills.length;

  return (
    <AppShell title="Jobs" activeKey="Jobs">
      <Reveal>
        <View style={styles.hero}>
          <View style={styles.heroTag}>
            <BriefcaseBusiness size={14} color={palette.primary} strokeWidth={2.2} />
            <Text style={styles.heroTagText}>Marketplace</Text>
          </View>
          <Text style={styles.heroTitle}>Find work that feels worth shipping.</Text>
          <Text style={styles.heroSubtitle}>
            Browse campus projects with cleaner filters, faster scan patterns, and a calmer hiring flow.
          </Text>
        </View>
      </Reveal>

      <Reveal delay={60}>
        <Card variant="elevated">
          <View style={styles.searchRow}>
            <View style={styles.searchField}>
              <TextField
                placeholder="Search jobs, tools, clubs, deliverables..."
                value={search}
                onChangeText={setSearch}
                leftIcon={<Search size={18} color={palette.mutedForeground} strokeWidth={2} />}
              />
            </View>
            <Pressable
              onPress={() => setShowFilters((prev) => !prev)}
              style={({ pressed }) => [
                styles.filterButton,
                showFilters && styles.filterButtonActive,
                pressed && styles.pressed,
              ]}
            >
              <SlidersHorizontal
                size={18}
                color={showFilters ? palette.primaryForeground : palette.foreground}
                strokeWidth={2}
              />
              {activeFilterCount > 0 ? (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          {showFilters ? (
            <View style={styles.filters}>
              <View style={styles.filterHeader}>
                <View style={styles.filterTitleRow}>
                  <Filter size={16} color={palette.foreground} strokeWidth={2.3} />
                  <Text style={styles.filterTitle}>Refine results</Text>
                </View>
                <Pressable
                  onPress={() => {
                    setSelectedSkills([]);
                    setStatusFilter("All");
                  }}
                  style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
                >
                  <Text style={styles.clearText}>Reset</Text>
                </Pressable>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Status</Text>
                <View style={styles.filterWrap}>
                  {statusFilters.map((status) => (
                    <Chip
                      key={status}
                      label={
                        status === "All"
                          ? "All"
                          : status.charAt(0).toUpperCase() + status.slice(1).replace("-", " ")
                      }
                      selected={statusFilter === status}
                      onPress={() => setStatusFilter(status)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Skills</Text>
                <View style={styles.filterWrap}>
                  {allSkills.length > 0 ? (
                    allSkills.map((skill) => (
                      <Chip
                        key={skill}
                        label={skill}
                        selected={selectedSkills.includes(skill)}
                        variant="accent"
                        onPress={() => toggleSkill(skill)}
                      />
                    ))
                  ) : (
                    <Text style={styles.filterHint}>Relevant skills will appear from available jobs.</Text>
                  )}
                </View>
              </View>
            </View>
          ) : null}
        </Card>
      </Reveal>

      {error ? (
        <Card variant="tinted">
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : null}

      {loading ? (
        <Card>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingDot} />
            <Text style={styles.mutedText}>Loading current jobs...</Text>
          </View>
        </Card>
      ) : (
        <>
          <Reveal delay={110}>
            <View style={styles.metaRow}>
              <Text style={styles.resultCount}>
                <Text style={styles.resultCountBold}>{jobs.length}</Text> job
                {jobs.length !== 1 ? "s" : ""} matched
              </Text>
              <View style={styles.listingBadge}>
                <BriefcaseBusiness size={14} color={palette.primary} strokeWidth={2.2} />
                <Text style={styles.listingText}>Curated</Text>
              </View>
            </View>
          </Reveal>

          {jobs.length > 0 ? (
            <View style={styles.list}>
              {jobs.map((job, index) => (
                <Reveal key={job.id} delay={130 + index * 30}>
                  <JobCard job={job} onPress={() => navigation.navigate("JobDetails", { id: job.id })} />
                </Reveal>
              ))}
            </View>
          ) : (
            <Card>
              <View style={styles.emptyCard}>
                <Search size={34} color={palette.mutedForeground} strokeWidth={1.8} />
                <Text style={styles.emptyTitle}>No jobs found</Text>
                <Text style={styles.emptyText}>
                  Try widening your filters or searching with broader keywords.
                </Text>
              </View>
            </Card>
          )}

          <View style={styles.pagination}>
            <Button
              variant="outline"
              size="sm"
              onPress={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1}
            >
              Previous
            </Button>
            <View style={styles.pageIndicator}>
              <Text style={styles.pageText}>{page}</Text>
              <Text style={styles.pageDivider}>/</Text>
              <Text style={styles.pageTotalText}>{totalPages}</Text>
            </View>
            <Button
              variant="outline"
              size="sm"
              onPress={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={page >= totalPages}
            >
              Next
            </Button>
          </View>
        </>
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
    backgroundColor: "rgba(14, 20, 36, 0.78)",
    padding: 22,
    gap: 14,
  },
  heroTag: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(231, 201, 140, 0.09)",
    borderWidth: 1,
    borderColor: "rgba(231, 201, 140, 0.16)",
    paddingHorizontal: 12,
    paddingVertical: 8,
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
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -1,
    color: palette.foreground,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.secondaryForeground,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  searchField: {
    flex: 1,
  },
  filterButton: {
    width: 56,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  filterButtonActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  filterBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    backgroundColor: palette.accent,
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: palette.accentForeground,
  },
  filters: {
    marginTop: 20,
    gap: 18,
  },
  filterHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  filterTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: palette.foreground,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  clearText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: palette.primary,
  },
  filterSection: {
    gap: 10,
  },
  filterLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: palette.mutedForeground,
  },
  filterWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: palette.mutedForeground,
  },
  errorText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: palette.destructive,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  resultCount: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  resultCountBold: {
    fontFamily: fonts.bodyBold,
    color: palette.foreground,
  },
  mutedText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  listingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radii.pill,
    backgroundColor: "rgba(231, 201, 140, 0.08)",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  listingText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: palette.primary,
  },
  list: {
    gap: 14,
  },
  emptyCard: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 24,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: palette.foreground,
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.mutedForeground,
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  pageIndicator: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  pageText: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    color: palette.foreground,
  },
  pageDivider: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  pageTotalText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
