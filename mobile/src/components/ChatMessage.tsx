import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ChatMsg } from "../types/cfms";
import { fonts, palette, radii, shadows } from "../theme/theme";

export const ChatMessage = ({
  message,
  isPosterMessage,
}: {
  message: ChatMsg;
  isPosterMessage: boolean;
}) => (
  <View style={[styles.row, isPosterMessage ? styles.rowStart : styles.rowEnd]}>
    <View style={[styles.bubble, isPosterMessage ? styles.posterBubble : styles.freelancerBubble]}>
      <View style={styles.header}>
        <View style={[styles.roleDot, isPosterMessage ? styles.posterDot : styles.freelancerDot]} />
        <Text style={styles.role}>{isPosterMessage ? "Poster" : "Freelancer"}</Text>
      </View>
      <Text style={styles.text}>{message.text}</Text>
      <Text style={styles.time}>
        {new Date(message.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  row: {
    marginBottom: 14,
    flexDirection: "row",
  },
  rowStart: {
    justifyContent: "flex-start",
  },
  rowEnd: {
    justifyContent: "flex-end",
  },
  bubble: {
    maxWidth: "82%",
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
    ...shadows.sm,
  },
  posterBubble: {
    borderColor: "rgba(231, 201, 140, 0.18)",
    backgroundColor: "rgba(231, 201, 140, 0.1)",
    borderTopLeftRadius: radii.sm,
  },
  freelancerBubble: {
    borderColor: "rgba(121, 167, 255, 0.16)",
    backgroundColor: "rgba(121, 167, 255, 0.08)",
    borderTopRightRadius: radii.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  roleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  posterDot: {
    backgroundColor: palette.primary,
  },
  freelancerDot: {
    backgroundColor: palette.accent,
  },
  role: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: palette.mutedForeground,
  },
  text: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: palette.foreground,
  },
  time: {
    fontFamily: fonts.body,
    fontSize: 11,
    alignSelf: "flex-end",
    color: palette.mutedForeground,
  },
});
