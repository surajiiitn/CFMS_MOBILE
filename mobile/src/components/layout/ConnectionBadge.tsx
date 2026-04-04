import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Wifi, WifiOff } from "lucide-react-native";
import { useConnection } from "../../context/ConnectionContext";
import { fonts, palette, radii } from "../../theme/theme";

const statusMap = {
  connected: {
    label: "Connected",
    backgroundColor: "rgba(79, 209, 165, 0.12)",
    borderColor: "rgba(79, 209, 165, 0.24)",
    color: palette.success,
  },
  degraded: {
    label: "Syncing",
    backgroundColor: "rgba(244, 180, 92, 0.12)",
    borderColor: "rgba(244, 180, 92, 0.24)",
    color: palette.warning,
  },
  offline: {
    label: "Offline",
    backgroundColor: "rgba(255, 131, 153, 0.12)",
    borderColor: "rgba(255, 131, 153, 0.24)",
    color: palette.destructive,
  },
} as const;

export const ConnectionBadge = ({ compact = false }: { compact?: boolean }) => {
  const { status, checking } = useConnection();
  const meta = statusMap[status];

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
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      {checking ? (
        <ActivityIndicator size="small" color={meta.color} />
      ) : status === "connected" ? (
        <Wifi size={13} color={meta.color} />
      ) : (
        <WifiOff size={13} color={meta.color} />
      )}
      {!compact ? <Text style={[styles.label, { color: meta.color }]}>{meta.label}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
});
