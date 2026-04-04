import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  CheckCircle,
  Clock3,
  IndianRupee,
  Sparkles,
  XCircle,
} from "lucide-react-native";
import type { Proposal } from "../types/cfms";
import { Avatar } from "./Avatar";
import { RatingStars } from "./RatingStars";
import { StatusBadge } from "./StatusBadge";
import { Button } from "./ui/Button";
import { fonts, palette, radii, shadows } from "../theme/theme";

export const ProposalCard = ({
  proposal,
  showActions = false,
  onAccept,
  onReject,
}: {
  proposal: Proposal;
  showActions?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
}) => (
  <View style={styles.card}>
    <View style={styles.header}>
      <View style={styles.identity}>
        <Avatar uri={proposal.freelancer.avatar} name={proposal.freelancer.name} size={52} />
        <View style={styles.identityCopy}>
          <Text numberOfLines={1} style={styles.name}>
            {proposal.freelancer.name}
          </Text>
          <Text numberOfLines={1} style={styles.meta}>
            {proposal.freelancer.branch || "Campus Student"}
            {proposal.freelancer.year ? ` • Year ${proposal.freelancer.year}` : ""}
          </Text>
        </View>
      </View>
      <StatusBadge status={proposal.status} />
    </View>

    <View style={styles.ratingRow}>
      <View style={styles.ratingTag}>
        <Sparkles size={12} color={palette.primary} strokeWidth={2.2} />
        <Text style={styles.ratingLabel}>Freelancer rating</Text>
      </View>
      <RatingStars rating={proposal.freelancer.rating} size={14} />
      <Text style={styles.ratingValue}>{proposal.freelancer.rating.toFixed(1)}</Text>
    </View>

    <View style={styles.approachBox}>
      <Text style={styles.approach}>{proposal.approach}</Text>
    </View>

    <View style={styles.metaRow}>
      <View style={styles.metaItem}>
        <Clock3 size={14} color={palette.accent} strokeWidth={2.2} />
        <Text style={styles.metaText}>{proposal.timeline}</Text>
      </View>
      <View style={styles.metaItem}>
        <IndianRupee size={14} color={palette.primary} strokeWidth={2.2} />
        <Text style={styles.metaValue}>₹{proposal.quote.toLocaleString()}</Text>
      </View>
    </View>

    {showActions && proposal.status === "pending" ? (
      <View style={styles.actions}>
        <Button size="sm" variant="accent" onPress={onAccept}>
          <CheckCircle size={14} color={palette.accentForeground} strokeWidth={2} />
          Accept
        </Button>
        <Button size="sm" variant="outline" onPress={onReject}>
          <XCircle size={14} color={palette.foreground} strokeWidth={2} />
          Reject
        </Button>
      </View>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: palette.surface,
    padding: 18,
    gap: 14,
    ...shadows.card,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  identity: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  identityCopy: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: palette.foreground,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: palette.mutedForeground,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  ratingTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radii.pill,
    backgroundColor: "rgba(231, 201, 140, 0.08)",
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  ratingLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: palette.primary,
  },
  ratingValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: palette.foreground,
  },
  approachBox: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 14,
  },
  approach: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.secondaryForeground,
  },
  metaRow: {
    flexDirection: "row",
    gap: 12,
  },
  metaItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.lg,
    backgroundColor: palette.cardMuted,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  metaText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: palette.secondaryForeground,
  },
  metaValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: palette.foreground,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2,
  },
});
