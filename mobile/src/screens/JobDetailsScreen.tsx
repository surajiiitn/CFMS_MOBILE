import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  FileText,
  IndianRupee,
  Send,
  Sparkles,
  X,
} from "lucide-react-native";
import { Avatar } from "../components/Avatar";
import { ProposalCard } from "../components/ProposalCard";
import { StatusBadge } from "../components/StatusBadge";
import { AppShell } from "../components/layout/AppShell";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Reveal } from "../components/ui/Reveal";
import { TextField } from "../components/ui/TextField";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import type { Job } from "../types/cfms";
import { fonts, palette, radii, shadows } from "../theme/theme";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "JobDetails">;

export const JobDetailsScreen = ({ route, navigation }: Props) => {
  const { id } = route.params;
  const { user } = useAuth();
  const { toast } = useToast();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyOpen, setApplyOpen] = useState(false);
  const [approach, setApproach] = useState("");
  const [timeline, setTimeline] = useState("");
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadJob = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.jobs.getById(id);
      setJob(data.job);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load job");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob().catch(() => null);
  }, [loadJob]);

  const isPoster = Boolean(job && user?.id === job.poster.id);
  const canApply = user?.role === "freelancer" && !isPoster && job?.status === "open";

  const handleApply = async () => {
    if (!job || !approach || !timeline || !quote) return;

    setSubmitting(true);
    try {
      await api.jobs.apply(job.id, {
        approach,
        timeline,
        quote: Number(quote),
      });
      toast({ title: "Proposal submitted", description: "Your proposal has been sent to the poster." });
      setApproach("");
      setTimeline("");
      setQuote("");
      setApplyOpen(false);
      await loadJob();
    } catch (err) {
      toast({
        title: "Unable to submit proposal",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleProposalAction = async (proposalId: string, action: "accept" | "reject") => {
    if (!job) return;

    try {
      const data = await api.jobs.updateProposalStatus(job.id, proposalId, action);
      toast({ title: action === "accept" ? "Proposal accepted" : "Proposal rejected" });

      if (action === "accept" && data.workspaceId) {
        navigation.navigate("Workspace", { id: data.workspaceId });
        return;
      }

      await loadJob();
    } catch (err) {
      toast({
        title: "Unable to update proposal",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    }
  };

  const body = useMemo(() => {
    if (loading) {
      return (
        <Card>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingDot} />
            <Text style={styles.mutedText}>Loading job details...</Text>
          </View>
        </Card>
      );
    }

    if (!job) {
      return (
        <Card>
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <FileText size={32} color={palette.mutedForeground} strokeWidth={1.6} />
            </View>
            <Text style={styles.emptyTitle}>Job not found</Text>
            <Text style={styles.mutedText}>{error || "This listing no longer exists."}</Text>
            <Button variant="outline" onPress={() => navigation.navigate("Jobs")}>
              <ArrowLeft size={16} color={palette.foreground} strokeWidth={2} />
              Back to Jobs
            </Button>
          </View>
        </Card>
      );
    }

    return (
      <>
        <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}>
          <View style={styles.backIcon}>
            <ArrowLeft size={16} color={palette.foreground} strokeWidth={2} />
          </View>
          <Text style={styles.backText}>Back to jobs</Text>
        </Pressable>

        {error ? (
          <Card variant="tinted">
            <View style={styles.errorBox}>
              <AlertTriangle size={18} color={palette.destructive} strokeWidth={2} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          </Card>
        ) : null}

        <Reveal>
          <View style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <View style={styles.heroTag}>
                <Sparkles size={13} color={palette.primary} strokeWidth={2.2} />
                <Text style={styles.heroTagText}>Live listing</Text>
              </View>
              <StatusBadge status={job.status} />
            </View>

            <Text style={styles.jobTitle}>{job.title}</Text>
            <Text style={styles.jobDescription}>{job.description}</Text>

            <View style={styles.skillWrap}>
              {job.skills.map((skill) => (
                <View key={skill} style={styles.skillChip}>
                  <Text style={styles.skillLabel}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        </Reveal>

        <Reveal delay={60}>
          <Card variant="elevated">
            <View style={styles.metaGrid}>
              <View style={styles.metaItem}>
                <View style={styles.metaIcon}>
                  <IndianRupee size={18} color={palette.primaryForeground} strokeWidth={2} />
                </View>
                <View style={styles.metaContent}>
                  <Text style={styles.metaLabel}>Budget</Text>
                  <Text style={styles.metaValue}>₹{job.budget.toLocaleString()}</Text>
                </View>
              </View>
              <View style={styles.metaItem}>
                <View style={[styles.metaIcon, styles.metaIconAlt]}>
                  <Calendar size={18} color={palette.foreground} strokeWidth={2} />
                </View>
                <View style={styles.metaContent}>
                  <Text style={styles.metaLabel}>Deadline</Text>
                  <Text style={styles.metaValue}>{job.deadline}</Text>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Deliverables</Text>
              <Text style={styles.sectionText}>
                {job.deliverables || "No specific deliverables were provided yet."}
              </Text>
            </View>

            <View style={styles.posterSection}>
              <Text style={styles.sectionLabel}>Posted by</Text>
              <View style={styles.posterRow}>
                <Avatar uri={job.poster.avatar} name={job.poster.name} size={48} />
                <View style={styles.posterInfo}>
                  <Text style={styles.posterName}>{job.poster.name}</Text>
                  <Text style={styles.posterMeta}>{job.poster.branch || "Campus Student"}</Text>
                </View>
              </View>
            </View>

            {canApply ? (
              <Button onPress={() => setApplyOpen(true)} size="lg" variant="accent">
                <Send size={16} color={palette.accentForeground} strokeWidth={2} />
                Submit Proposal
              </Button>
            ) : null}
          </Card>
        </Reveal>

        {isPoster && job.applicants.length > 0 ? (
          <Reveal delay={100}>
            <View style={styles.proposalsSection}>
              <View style={styles.proposalsHeader}>
                <Text style={styles.proposalsTitle}>Proposals</Text>
                <View style={styles.proposalsBadge}>
                  <Text style={styles.proposalsCount}>{job.applicants.length}</Text>
                </View>
              </View>
              <View style={styles.proposalList}>
                {job.applicants.map((proposal, index) => (
                  <Reveal key={proposal.id} delay={130 + index * 35}>
                    <ProposalCard
                      proposal={proposal}
                      showActions
                      onAccept={() => handleProposalAction(proposal.id, "accept")}
                      onReject={() => handleProposalAction(proposal.id, "reject")}
                    />
                  </Reveal>
                ))}
              </View>
            </View>
          </Reveal>
        ) : null}
      </>
    );
  }, [loading, job, error, navigation, canApply, isPoster]);

  return (
    <AppShell title="Job Details" activeKey="Jobs">
      {body}

      <Modal visible={applyOpen} transparent animationType="fade" onRequestClose={() => setApplyOpen(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalScrim} onPress={() => setApplyOpen(false)} />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconWrap}>
                <Sparkles size={20} color={palette.primary} strokeWidth={2.2} />
              </View>
              <View style={styles.modalHeaderText}>
                <Text style={styles.modalTitle}>Submit proposal</Text>
                <Text style={styles.modalSubtitle}>Stand out with a serious plan and timeline.</Text>
              </View>
              <Pressable onPress={() => setApplyOpen(false)} style={styles.modalClose}>
                <X size={18} color={palette.mutedForeground} strokeWidth={2} />
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalContent}>
              <TextField
                label="Your Approach"
                placeholder="Explain how you'll solve this project."
                value={approach}
                onChangeText={setApproach}
                multiline
              />
              <TextField
                label="Estimated Timeline"
                placeholder="5-7 days"
                value={timeline}
                onChangeText={setTimeline}
              />
              <TextField
                label="Your Quote (₹)"
                placeholder="Enter your proposed amount"
                keyboardType="numeric"
                value={quote}
                onChangeText={setQuote}
              />
              <View style={styles.modalActions}>
                <Button onPress={handleApply} loading={submitting} size="lg" variant="accent">
                  <Send size={16} color={palette.accentForeground} strokeWidth={2} />
                  Submit Proposal
                </Button>
                <Button variant="ghost" onPress={() => setApplyOpen(false)}>
                  Cancel
                </Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </AppShell>
  );
};

const styles = StyleSheet.create({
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
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-start",
  },
  backIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.sm,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  backText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: palette.destructive,
  },
  emptyCard: {
    alignItems: "center",
    gap: 16,
    paddingVertical: 32,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  emptyTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    color: palette.foreground,
  },
  mutedText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.mutedForeground,
    textAlign: "center",
  },
  heroCard: {
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(14, 20, 36, 0.82)",
    padding: 24,
    gap: 16,
    ...shadows.card,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
  },
  heroTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(231, 201, 140, 0.08)",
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
  jobTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -1.2,
    color: palette.foreground,
  },
  jobDescription: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: palette.secondaryForeground,
  },
  skillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillChip: {
    borderRadius: radii.pill,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  skillLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: palette.secondaryForeground,
  },
  metaGrid: {
    gap: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: radii.lg,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 14,
  },
  metaIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    backgroundColor: palette.primary,
  },
  metaIconAlt: {
    backgroundColor: "rgba(121, 167, 255, 0.18)",
  },
  metaContent: {
    gap: 2,
  },
  metaLabel: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: palette.mutedForeground,
  },
  metaValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: palette.foreground,
  },
  section: {
    gap: 10,
    paddingTop: 4,
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: palette.mutedForeground,
  },
  sectionText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.secondaryForeground,
  },
  posterSection: {
    gap: 10,
  },
  posterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  posterInfo: {
    gap: 2,
  },
  posterName: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: palette.foreground,
  },
  posterMeta: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: palette.mutedForeground,
  },
  proposalsSection: {
    gap: 14,
  },
  proposalsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  proposalsTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: palette.foreground,
  },
  proposalsBadge: {
    minWidth: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: "rgba(231, 201, 140, 0.08)",
  },
  proposalsCount: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: palette.primary,
  },
  proposalList: {
    gap: 14,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: "rgba(4, 8, 16, 0.6)",
  },
  modalScrim: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    maxHeight: "82%",
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: palette.surfaceStrong,
    overflow: "hidden",
    ...shadows.modal,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  modalIconWrap: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    backgroundColor: "rgba(231, 201, 140, 0.1)",
  },
  modalHeaderText: {
    flex: 1,
    gap: 2,
  },
  modalTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: palette.foreground,
  },
  modalSubtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: palette.mutedForeground,
  },
  modalClose: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  modalContent: {
    padding: 20,
    gap: 18,
  },
  modalActions: {
    gap: 10,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
