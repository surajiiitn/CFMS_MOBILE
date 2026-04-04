import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Calendar,
  CheckCircle2,
  Clock3,
  FolderOpen,
  IndianRupee,
  Link2,
  Plus,
  RotateCcw,
  Send,
  Upload,
} from "lucide-react-native";
import { ChatMessage } from "../components/ChatMessage";
import { RatingStars } from "../components/RatingStars";
import { StatusBadge } from "../components/StatusBadge";
import { AppShell } from "../components/layout/AppShell";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Reveal } from "../components/ui/Reveal";
import { TextField } from "../components/ui/TextField";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, HttpError } from "../lib/api";
import { formatDateTime, getEndOfDayTimestamp, getTimestamp } from "../lib/date";
import {
  connectSocket,
  getSocket,
  joinWorkspaceRoom,
  leaveWorkspaceRoom,
  sendWorkspaceSocketMessage,
} from "../lib/socket";
import { normalizeExternalUrl } from "../lib/url";
import type { ChatMsg, Workspace } from "../types/cfms";
import { fonts, palette, radii } from "../theme/theme";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Workspace">;

const formatDuration = (milliseconds: number) => {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);

  return parts.slice(0, 3).join(" ");
};

export const WorkspaceScreen = ({ route, navigation }: Props) => {
  const id = route.params?.id;
  const { user, token } = useAuth();
  const { toast } = useToast();

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [message, setMessage] = useState("");
  const [newLink, setNewLink] = useState("");
  const [showAddLink, setShowAddLink] = useState(false);
  const [submissionLink, setSubmissionLink] = useState("");
  const [submissionNotes, setSubmissionNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [approving, setApproving] = useState(false);
  const [requestingChanges, setRequestingChanges] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [error, setError] = useState("");

  const refreshWorkspace = useCallback(async (workspaceId: string) => {
    const data = await api.workspaces.getById(workspaceId);
    setWorkspace(data.workspace);
    setMessages(data.messages);
    setSubmissionLink(data.workspace.submission?.link || "");
    setSubmissionNotes(data.workspace.submission?.notes || "");
  }, []);

  useEffect(() => {
    const timer = globalThis.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => globalThis.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      setLoading(true);
      setError("");

      try {
        if (id) {
          await refreshWorkspace(id);
          try {
            await api.workspaces.start(id);
          } catch {
            // no-op
          }
          return;
        }

        const list = await api.workspaces.listMine();
        if (!active) return;

        if (list.workspaces.length === 0) {
          setWorkspace(null);
          setMessages([]);
          return;
        }

        navigation.replace("Workspace", { id: list.workspaces[0].id });
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load workspace");
      } finally {
        if (active) setLoading(false);
      }
    };

    initialize().catch(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [id, navigation, refreshWorkspace]);

  useEffect(() => {
    const isWorkspaceActive =
      workspace?.status === "Active" && workspace?.job?.status !== "completed";

    if (!id || !token || !isWorkspaceActive) return;

    const socket = connectSocket(token);

    const joinCurrentRoom = () => {
      joinWorkspaceRoom(id).catch(() => {
        setError("Unable to connect live chat. Retrying...");
      });
    };

    joinCurrentRoom();

    const onSocketConnect = () => {
      joinCurrentRoom();
      setError("");
    };

    const onNewMessage = (incoming: ChatMsg) => {
      setMessages((prev) => {
        if (prev.some((msg) => msg.id === incoming.id)) return prev;
        return [...prev, incoming];
      });
    };

    const refresh = () => {
      refreshWorkspace(id).catch(() => null);
    };

    socket.on("connect", onSocketConnect);
    socket.on("workspace:message:new", onNewMessage);
    socket.on("workspace:submitted", refresh);
    socket.on("workspace:reopened", refresh);
    socket.on("workspace:completed", refresh);

    return () => {
      const activeSocket = getSocket();
      activeSocket?.off("connect", onSocketConnect);
      activeSocket?.off("workspace:message:new", onNewMessage);
      activeSocket?.off("workspace:submitted", refresh);
      activeSocket?.off("workspace:reopened", refresh);
      activeSocket?.off("workspace:completed", refresh);
      leaveWorkspaceRoom(id);
    };
  }, [id, token, workspace?.status, workspace?.job?.status, refreshWorkspace]);

  useEffect(() => {
    setRating(0);
    setRatingComment("");
  }, [workspace?.id]);

  const sendMessage = async () => {
    if (!id || !message.trim()) return;

    setSending(true);
    try {
      await sendWorkspaceSocketMessage(id, message.trim());
      setMessage("");
      setError("");
    } catch {
      try {
        await api.workspaces.sendMessage(id, message.trim());
        setMessage("");
        await refreshWorkspace(id);
      } catch (err) {
        toast({
          title: "Unable to send message",
          description: err instanceof Error ? err.message : "Please try again",
          variant: "destructive",
        });
      }
    } finally {
      setSending(false);
    }
  };

  const addLink = async () => {
    if (!id || !newLink.trim()) return;

    const normalizedUrl = normalizeExternalUrl(newLink);
    if (!normalizedUrl) {
      toast({
        title: "Invalid resource link",
        description: "Enter a valid URL before adding a resource.",
        variant: "destructive",
      });
      return;
    }

    try {
      await api.workspaces.addResource(id, normalizedUrl);
      setNewLink("");
      setShowAddLink(false);
      await refreshWorkspace(id);
    } catch (err) {
      toast({
        title: "Unable to add resource",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    }
  };

  const submitWork = async () => {
    const normalizedSubmissionUrl = normalizeExternalUrl(submissionLink);

    if (!id || !submissionLink.trim()) {
      toast({
        title: "Submission link required",
        description: "Please add a valid submission URL",
        variant: "destructive",
      });
      return;
    }

    if (!normalizedSubmissionUrl) {
      toast({
        title: "Invalid submission link",
        description: "Please add a valid submission URL",
        variant: "destructive",
      });
      return;
    }

    try {
      await api.workspaces.submit(id, {
        link: normalizedSubmissionUrl,
        notes: submissionNotes.trim(),
      });
      toast({ title: "Work submitted", description: "Your work has been submitted for review." });
      await refreshWorkspace(id);
    } catch (err) {
      toast({
        title: "Unable to submit work",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    }
  };

  const approveSubmission = async () => {
    if (!id) return;

    setApproving(true);
    try {
      await api.workspaces.approve(id);
      toast({ title: "Submission approved", description: "Job marked as completed." });
      await refreshWorkspace(id);
    } catch (err) {
      toast({
        title: "Unable to approve",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setApproving(false);
    }
  };

  const requestChanges = async () => {
    if (!id) return;

    setRequestingChanges(true);
    try {
      await api.workspaces.reopen(id);
      toast({ title: "Changes requested", description: "Workspace moved back to development." });
      await refreshWorkspace(id);
    } catch (err) {
      toast({
        title: "Unable to request changes",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setRequestingChanges(false);
    }
  };

  const submitRating = async () => {
    if (!id || !workspace) return;

    if (rating < 1 || rating > 5) {
      toast({
        title: "Rating required",
        description: "Please select a rating from 1 to 5.",
        variant: "destructive",
      });
      return;
    }

    const toUserId = isPoster ? workspace.freelancer.id : workspace.poster.id;
    setSubmittingRating(true);
    try {
      await api.workspaces.review(id, {
        toUserId,
        rating,
        comment: ratingComment.trim(),
      });
      toast({ title: "Rating submitted", description: "Thanks for sharing your feedback." });
      navigation.replace("Workspace");
    } catch (err) {
      if (err instanceof HttpError && err.status === 409) {
        toast({ title: "Rating already submitted", description: "This workspace has already been rated and closed." });
        navigation.replace("Workspace");
        return;
      }

      toast({
        title: "Unable to submit rating",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setSubmittingRating(false);
    }
  };

  const isFreelancer = useMemo(
    () => Boolean(workspace && user && workspace.freelancer.id === user.id),
    [workspace, user]
  );

  const isPoster = useMemo(
    () => Boolean(workspace && user && workspace.poster.id === user.id),
    [workspace, user]
  );

  const handleOpenExternalUrl = async (rawUrl: string) => {
    const url = normalizeExternalUrl(rawUrl);
    if (!url) {
      toast({
        title: "Invalid link",
        description: "Please use a valid URL.",
        variant: "destructive",
      });
      return;
    }

    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      toast({
        title: "Unable to open link",
        description: "This link is not supported on this device.",
        variant: "destructive",
      });
      return;
    }

    await Linking.openURL(url);
  };

  if (loading) {
    return (
      <AppShell title="Workspace" activeKey="Workspace">
        <Card>
          <View style={styles.loadingRow}>
            <View style={styles.loadingDot} />
            <Text style={styles.mutedText}>Loading workspace...</Text>
          </View>
        </Card>
      </AppShell>
    );
  }

  if (!workspace) {
    return (
      <AppShell title="Workspace" activeKey="Workspace">
        <Card>
          <View style={styles.emptyCard}>
            <FolderOpen size={36} color={palette.mutedForeground} strokeWidth={1.7} />
            <Text style={styles.mutedText}>
              {error || "No active workspace found. Accept a proposal to create one."}
            </Text>
          </View>
        </Card>
      </AppShell>
    );
  }

  const job = workspace.job;
  const isWorkspaceClosed = workspace.status === "Completed" || job.status === "completed";
  const hasSubmission = Boolean(workspace.submission?.submittedAt && workspace.submission?.link);
  const canFreelancerSubmit = isFreelancer && (job.status === "assigned" || job.status === "in-progress");
  const deadlineEndMs = getEndOfDayTimestamp(job.deadline);
  const remainingToDeadlineMs = deadlineEndMs === null ? null : deadlineEndMs - nowMs;
  const completedAtMs = getTimestamp(workspace.approvedAt);
  const startedAtMs = getTimestamp(workspace.createdAt);
  const projectTimerLabel =
    deadlineEndMs === null || remainingToDeadlineMs === null
      ? "Deadline unavailable"
      : remainingToDeadlineMs >= 0
        ? `${formatDuration(remainingToDeadlineMs)} left`
        : `${formatDuration(Math.abs(remainingToDeadlineMs))} overdue`;
  const projectElapsedLabel =
    startedAtMs === null
      ? ""
      : job.status === "completed" && completedAtMs
        ? `Completed in ${formatDuration(Math.max(completedAtMs - startedAtMs, 0))}`
        : `Live for ${formatDuration(Math.max(nowMs - startedAtMs, 0))}`;

  return (
    <AppShell title="Workspace" activeKey="Workspace" scroll={false} contentContainerStyle={styles.flex}>
      <View style={styles.flex}>
        {error ? (
          <Card variant="tinted">
            <Text style={styles.warningText}>{error}</Text>
          </Card>
        ) : null}

        <Reveal>
          <View style={styles.hero}>
            <View style={styles.heroHeader}>
              <View style={styles.heroCopy}>
                <Text style={styles.heroTag}>Live workspace</Text>
                <Text numberOfLines={2} style={styles.heroTitle}>
                  {job.title}
                </Text>
              </View>
              <StatusBadge status={job.status} />
            </View>
            <View style={styles.metaWrap}>
              <View style={styles.metaPill}>
                <Calendar size={14} color={palette.foreground} strokeWidth={2} />
                <Text style={styles.metaText}>{job.deadline}</Text>
              </View>
              <View style={styles.metaPill}>
                <IndianRupee size={14} color={palette.primary} strokeWidth={2.2} />
                <Text style={styles.metaText}>₹{job.budget}</Text>
              </View>
              <View style={styles.metaPill}>
                <Clock3 size={14} color={palette.accent} strokeWidth={2.2} />
                <Text style={styles.metaText}>{projectTimerLabel}</Text>
              </View>
              {projectElapsedLabel ? (
                <View style={styles.metaPill}>
                  <Clock3 size={14} color={palette.mutedForeground} strokeWidth={2} />
                  <Text style={styles.metaText}>{projectElapsedLabel}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </Reveal>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          contentContainerStyle={styles.content}
        >
          <Reveal delay={60}>
            <Card variant="elevated" style={styles.chatCard}>
              <Text style={styles.sectionTitle}>Team chat</Text>

              <ScrollView style={styles.chatScroll} contentContainerStyle={styles.chatContent}>
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      isPosterMessage={msg.senderId === workspace.poster.id}
                    />
                  ))
                ) : (
                  <Text style={styles.mutedText}>No messages yet. Start the conversation.</Text>
                )}
              </ScrollView>

              <View style={styles.messageComposer}>
                <View style={styles.composerField}>
                  <TextField
                    placeholder={isWorkspaceClosed ? "Workspace closed. Chat disabled." : "Type a message"}
                    value={message}
                    onChangeText={setMessage}
                    editable={!sending && !isWorkspaceClosed}
                  />
                </View>
                <Button size="icon" onPress={sendMessage} disabled={sending || isWorkspaceClosed}>
                  {sending ? (
                    <ActivityIndicator color={palette.primaryForeground} />
                  ) : (
                    <Send size={16} color={palette.primaryForeground} />
                  )}
                </Button>
              </View>
            </Card>
          </Reveal>

          <Reveal delay={90}>
            <Card>
              <View style={styles.rowBetween}>
                <Text style={styles.blockTitle}>Shared resources</Text>
                {!isWorkspaceClosed ? (
                  <Pressable
                    onPress={() => setShowAddLink((prev) => !prev)}
                    style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
                  >
                    <Plus size={14} color={palette.primary} />
                    <Text style={styles.addLabel}>Add</Text>
                  </Pressable>
                ) : null}
              </View>

              {showAddLink ? (
                <View style={styles.addLinkRow}>
                  <View style={styles.flex}>
                    <TextField placeholder="https://..." value={newLink} onChangeText={setNewLink} />
                  </View>
                  <Button size="sm" onPress={addLink}>
                    Add
                  </Button>
                </View>
              ) : null}

              <View style={styles.resourceList}>
                {workspace.resources.length > 0 ? (
                  workspace.resources.map((resource) => (
                    <Pressable
                      key={resource.id}
                      style={({ pressed }) => [styles.resourceItem, pressed && styles.pressed]}
                      onPress={() => handleOpenExternalUrl(resource.url)}
                    >
                      <Link2 size={16} color={palette.accent} />
                      <Text numberOfLines={1} style={styles.resourceText}>
                        {resource.url}
                      </Text>
                    </Pressable>
                  ))
                ) : (
                  <Text style={styles.mutedText}>No resources shared yet.</Text>
                )}
              </View>
            </Card>
          </Reveal>

          <Reveal delay={120}>
            <Card>
              <Text style={styles.blockTitle}>Submission</Text>
              <View style={styles.submissionBlock}>
                {isFreelancer ? (
                  <>
                    <TextField
                      label="Submission Link"
                      placeholder="Submission link or file URL"
                      value={submissionLink}
                      onChangeText={setSubmissionLink}
                      editable={canFreelancerSubmit}
                    />
                    <TextField
                      label="Notes"
                      placeholder="Notes for reviewer"
                      value={submissionNotes}
                      onChangeText={setSubmissionNotes}
                      multiline
                      editable={canFreelancerSubmit}
                    />

                    {canFreelancerSubmit ? (
                      <Button onPress={submitWork}>
                        <Upload size={16} color={palette.primaryForeground} />
                        Submit Work
                      </Button>
                    ) : null}

                    {workspace.submission?.submittedAt ? (
                      <Text style={styles.smallMuted}>
                        Submitted at {formatDateTime(workspace.submission.submittedAt)}
                      </Text>
                    ) : null}

                    <Text style={styles.smallMuted}>Add your final deliverables and review notes.</Text>
                  </>
                ) : null}

                {isPoster ? (
                  <>
                    {hasSubmission ? (
                      <View style={styles.submittedCard}>
                        <Text style={styles.miniLabel}>Submitted Link</Text>
                        <Pressable onPress={() => handleOpenExternalUrl(workspace.submission.link)}>
                          <Text style={styles.resourceText}>{workspace.submission.link}</Text>
                        </Pressable>
                        <Text style={styles.miniLabel}>Notes</Text>
                        <Text style={styles.mutedText}>{workspace.submission.notes || "No notes added."}</Text>
                        <Text style={styles.smallMuted}>
                          Submitted at {formatDateTime(workspace.submission.submittedAt)}
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.mutedText}>Freelancer has not submitted work yet.</Text>
                    )}

                    {job.status === "submitted" ? (
                      <View style={styles.actionGroup}>
                        <Button variant="outline" onPress={requestChanges} disabled={requestingChanges || approving}>
                          {requestingChanges ? (
                            <ActivityIndicator color={palette.foreground} />
                          ) : (
                            <RotateCcw size={16} color={palette.foreground} />
                          )}
                          Back to Development
                        </Button>
                        <Button onPress={approveSubmission} disabled={approving || requestingChanges}>
                          {approving ? (
                            <ActivityIndicator color={palette.primaryForeground} />
                          ) : (
                            <CheckCircle2 size={16} color={palette.primaryForeground} />
                          )}
                          Approve Submission
                        </Button>
                      </View>
                    ) : null}
                  </>
                ) : null}
              </View>
            </Card>
          </Reveal>

          {job.status === "completed" ? (
            <Reveal delay={150}>
              <Card>
                <Text style={styles.blockTitle}>Project rating</Text>
                <View style={styles.submissionBlock}>
                  <Text style={styles.mutedText}>
                    Rate {isPoster ? workspace.freelancer.name : workspace.poster.name} for this completed project.
                  </Text>
                  <RatingStars rating={rating} interactive={!submittingRating} onChange={setRating} size={24} />
                  <TextField
                    label="Feedback"
                    value={ratingComment}
                    onChangeText={setRatingComment}
                    placeholder="Optional feedback"
                    multiline
                    editable={!submittingRating}
                  />
                  <Button onPress={submitRating} disabled={submittingRating || rating < 1}>
                    {submittingRating ? <ActivityIndicator color={palette.primaryForeground} /> : null}
                    Submit Rating
                  </Button>
                </View>
              </Card>
            </Reveal>
          ) : null}
        </ScrollView>
      </View>
    </AppShell>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    gap: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  loadingRow: {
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
  hero: {
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(14, 20, 36, 0.82)",
    padding: 22,
    gap: 16,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
  },
  heroCopy: {
    flex: 1,
    gap: 6,
  },
  heroTag: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: palette.primary,
  },
  heroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -1,
    color: palette.foreground,
  },
  metaWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  metaText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: palette.secondaryForeground,
  },
  warningText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: palette.warning,
  },
  mutedText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.mutedForeground,
  },
  smallMuted: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: palette.mutedForeground,
  },
  emptyCard: {
    alignItems: "center",
    gap: 14,
    paddingVertical: 24,
  },
  chatCard: {
    minHeight: 480,
  },
  sectionTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    color: palette.foreground,
  },
  chatScroll: {
    marginTop: 18,
    flex: 1,
    minHeight: 290,
    maxHeight: 340,
    borderRadius: radii.lg,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 12,
  },
  chatContent: {
    paddingBottom: 10,
  },
  messageComposer: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
  },
  composerField: {
    flex: 1,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  blockTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 18,
    color: palette.foreground,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(231, 201, 140, 0.08)",
  },
  addLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: palette.primary,
  },
  addLinkRow: {
    marginTop: 16,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-end",
  },
  resourceList: {
    marginTop: 16,
    gap: 10,
  },
  resourceItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(121, 167, 255, 0.16)",
    backgroundColor: "rgba(121, 167, 255, 0.08)",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  resourceText: {
    flex: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: palette.accent,
  },
  submissionBlock: {
    marginTop: 16,
    gap: 14,
  },
  submittedCard: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 16,
    gap: 10,
  },
  miniLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: palette.mutedForeground,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  actionGroup: {
    gap: 12,
    marginTop: 8,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
