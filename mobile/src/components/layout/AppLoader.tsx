import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GraduationCap } from "lucide-react-native";
import { fonts, palette, radii } from "../../theme/theme";

export const AppLoader = ({
  title = "Launching CFMS",
  subtitle = "Preparing your workspace",
}: {
  title?: string;
  subtitle?: string;
}) => (
  <LinearGradient colors={["#050914", "#0A1120", "#0D1426"]} style={styles.container}>
    <LinearGradient
      colors={["#85B4FF", "#4E7BFF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.logo}
    >
      <GraduationCap size={30} color={palette.accentForeground} />
    </LinearGradient>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.subtitle}>{subtitle}</Text>
    <ActivityIndicator size="large" color={palette.primary} style={styles.spinner} />
  </LinearGradient>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  logo: {
    width: 78,
    height: 78,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.xl,
    borderCurve: "continuous",
  },
  title: {
    marginTop: 22,
    fontFamily: fonts.displayBold,
    fontSize: 30,
    color: palette.foreground,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 15,
    color: palette.mutedForeground,
    textAlign: "center",
  },
  spinner: {
    marginTop: 24,
  },
});
