import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { palette, radii, shadows } from "../../theme/theme";

type CardVariant = "default" | "elevated" | "bordered" | "tinted";

export const Card = ({
  children,
  style,
  variant = "default",
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: CardVariant;
}) => (
  <View
    style={[
      styles.card,
      variant === "elevated" && styles.elevated,
      variant === "bordered" && styles.bordered,
      variant === "tinted" && styles.tinted,
      style,
    ]}
  >
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: palette.border,
    padding: 22,
    ...shadows.card,
  },
  elevated: {
    backgroundColor: palette.surfaceStrong,
    borderColor: palette.borderStrong,
    ...shadows.cardHover,
  },
  bordered: {
    backgroundColor: "rgba(8, 14, 26, 0.32)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    shadowOpacity: 0,
    elevation: 0,
  },
  tinted: {
    backgroundColor: "rgba(121, 167, 255, 0.08)",
    borderColor: "rgba(121, 167, 255, 0.16)",
  },
});
