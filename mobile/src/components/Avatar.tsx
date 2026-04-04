import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { UserRound } from "lucide-react-native";
import { fonts, palette, radii } from "../theme/theme";

export const Avatar = ({
  uri,
  name,
  size = 40,
}: {
  uri?: string | null;
  name?: string | null;
  size?: number;
}) => {
  const borderRadius = size > 60 ? radii.lg : size > 40 ? radii.md : radii.sm;

  if (uri) {
    return (
      <View style={[styles.wrapper, { width: size, height: size, borderRadius }]}>
        <Image
          source={{ uri }}
          style={[
            styles.image,
            { width: size - 4, height: size - 4, borderRadius: borderRadius - 2 },
          ]}
        />
      </View>
    );
  }

  const initials = name
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <LinearGradient
      colors={["#1E2A46", "#111A2C", "#3E5A95"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius,
        },
      ]}
    >
      {initials ? (
        <Text style={[styles.initials, { fontSize: Math.max(12, size / 2.9) }]}>
          {initials}
        </Text>
      ) : (
        <UserRound
          size={Math.max(16, size / 2.5)}
          color={palette.secondaryForeground}
          strokeWidth={2}
        />
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  image: {
    backgroundColor: palette.card,
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  initials: {
    fontFamily: fonts.bodyBold,
    color: palette.foreground,
    letterSpacing: 0.5,
  },
});
