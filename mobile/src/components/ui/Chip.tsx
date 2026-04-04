import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { fonts, palette, radii } from "../../theme/theme";

type ChipVariant = "default" | "accent" | "success" | "warning";

export const Chip = ({
  label,
  selected = false,
  variant = "default",
  onPress,
}: {
  label: string;
  selected?: boolean;
  variant?: ChipVariant;
  onPress?: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={({ pressed }) => [
      styles.base,
      selected ? styles.selected : styles.unselected,
      selected && variant === "accent" && styles.selectedAccent,
      selected && variant === "success" && styles.selectedSuccess,
      selected && variant === "warning" && styles.selectedWarning,
      pressed && styles.pressed,
    ]}
  >
    {selected ? <View style={styles.dot} /> : null}
    <Text
      style={[
        styles.label,
        selected ? styles.selectedLabel : styles.unselectedLabel,
        selected && variant === "accent" && styles.accentLabel,
        selected && variant === "success" && styles.successLabel,
        selected && variant === "warning" && styles.warningLabel,
      ]}
    >
      {label}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  selected: {
    borderColor: "rgba(231, 201, 140, 0.28)",
    backgroundColor: "rgba(231, 201, 140, 0.12)",
  },
  selectedAccent: {
    borderColor: "rgba(121, 167, 255, 0.3)",
    backgroundColor: "rgba(121, 167, 255, 0.12)",
  },
  selectedSuccess: {
    borderColor: "rgba(79, 209, 165, 0.32)",
    backgroundColor: "rgba(79, 209, 165, 0.12)",
  },
  selectedWarning: {
    borderColor: "rgba(244, 180, 92, 0.34)",
    backgroundColor: "rgba(244, 180, 92, 0.14)",
  },
  unselected: {
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: palette.primary,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.2,
  },
  selectedLabel: {
    color: palette.primary,
  },
  accentLabel: {
    color: palette.accent,
  },
  successLabel: {
    color: palette.success,
  },
  warningLabel: {
    color: palette.warning,
  },
  unselectedLabel: {
    color: palette.secondaryForeground,
  },
});
