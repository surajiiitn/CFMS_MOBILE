import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { fonts, palette, radii } from "../theme/theme";

type Status =
  | "open"
  | "assigned"
  | "in-progress"
  | "submitted"
  | "completed"
  | "pending"
  | "accepted"
  | "rejected";

const stylesByStatus = {
  open: {
    backgroundColor: "rgba(121, 167, 255, 0.12)",
    borderColor: "rgba(121, 167, 255, 0.26)",
    color: palette.accent,
    dotColor: palette.accent,
  },
  assigned: {
    backgroundColor: "rgba(231, 201, 140, 0.12)",
    borderColor: "rgba(231, 201, 140, 0.26)",
    color: palette.primary,
    dotColor: palette.primary,
  },
  "in-progress": {
    backgroundColor: "rgba(126, 214, 248, 0.14)",
    borderColor: "rgba(126, 214, 248, 0.26)",
    color: palette.cyan,
    dotColor: palette.cyan,
  },
  submitted: {
    backgroundColor: "rgba(167, 145, 255, 0.14)",
    borderColor: "rgba(167, 145, 255, 0.26)",
    color: palette.violet,
    dotColor: palette.violet,
  },
  completed: {
    backgroundColor: "rgba(79, 209, 165, 0.14)",
    borderColor: "rgba(79, 209, 165, 0.26)",
    color: palette.success,
    dotColor: palette.success,
  },
  pending: {
    backgroundColor: "rgba(244, 180, 92, 0.14)",
    borderColor: "rgba(244, 180, 92, 0.26)",
    color: palette.warning,
    dotColor: palette.warning,
  },
  accepted: {
    backgroundColor: "rgba(79, 209, 165, 0.14)",
    borderColor: "rgba(79, 209, 165, 0.26)",
    color: palette.success,
    dotColor: palette.success,
  },
  rejected: {
    backgroundColor: "rgba(255, 131, 153, 0.14)",
    borderColor: "rgba(255, 131, 153, 0.26)",
    color: palette.destructive,
    dotColor: palette.destructive,
  },
} satisfies Record<
  Status,
  { backgroundColor: string; borderColor: string; color: string; dotColor: string }
>;

const labels: Record<Status, string> = {
  open: "Open",
  assigned: "Assigned",
  "in-progress": "In Progress",
  submitted: "Submitted",
  completed: "Completed",
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
};

export const StatusBadge = ({ status }: { status: Status }) => {
  const meta = stylesByStatus[status];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: meta.backgroundColor,
          borderColor: meta.borderColor,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: meta.dotColor }]} />
      <Text style={[styles.label, { color: meta.color }]}>{labels[status]}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
});
