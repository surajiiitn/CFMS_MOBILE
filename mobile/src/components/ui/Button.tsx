import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { fonts, palette, radii, shadows } from "../../theme/theme";

type ButtonVariant = "primary" | "outline" | "ghost" | "accent" | "soft";
type ButtonSize = "lg" | "md" | "sm" | "icon";

type ButtonProps = {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  style?: StyleProp<ViewStyle>;
};

const getLabelColor = (variant: ButtonVariant) => {
  if (variant === "primary") return palette.primaryForeground;
  if (variant === "accent") return palette.accentForeground;
  return palette.foreground;
};

export const Button = ({
  children,
  onPress,
  disabled = false,
  loading = false,
  variant = "primary",
  size = "md",
  style,
}: ButtonProps) => {
  const isDisabled = disabled || loading;
  const labelColor = getLabelColor(variant);
  const filled = variant === "primary" || variant === "accent";

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        size === "lg" && styles.large,
        size === "sm" && styles.small,
        size === "icon" && styles.icon,
        !filled && variant === "outline" && styles.outline,
        !filled && variant === "ghost" && styles.ghost,
        !filled && variant === "soft" && styles.soft,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {filled ? (
        <LinearGradient
          colors={
            variant === "primary"
              ? ["#F0D7A2", "#D3A862"]
              : ["#85B4FF", "#4E7BFF"]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            StyleSheet.absoluteFillObject,
            styles.fill,
            variant === "primary" ? styles.primaryFill : styles.accentFill,
          ]}
        />
      ) : null}
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : null}
      <View style={styles.content}>
        {React.Children.map(children, (child) => {
          if (typeof child === "string" || typeof child === "number") {
            return (
              <Text
                style={[
                  styles.label,
                  size === "lg" && styles.largeLabel,
                  size === "sm" && styles.smallLabel,
                  { color: labelColor },
                ]}
              >
                {child}
              </Text>
            );
          }

          return child;
        })}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: radii.md,
    borderCurve: "continuous",
    paddingHorizontal: 22,
    paddingVertical: 14,
  },
  fill: {
    borderRadius: radii.md,
  },
  primaryFill: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    ...shadows.glow,
  },
  accentFill: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  outline: {
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  ghost: {
    backgroundColor: "transparent",
  },
  soft: {
    backgroundColor: palette.secondary,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  large: {
    minHeight: 60,
    paddingHorizontal: 28,
    borderRadius: radii.lg,
  },
  small: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.sm,
  },
  icon: {
    width: 48,
    minWidth: 48,
    minHeight: 48,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderRadius: radii.md,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.52,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    letterSpacing: 0.2,
  },
  largeLabel: {
    fontSize: 16,
    letterSpacing: 0.3,
  },
  smallLabel: {
    fontSize: 13,
  },
});
