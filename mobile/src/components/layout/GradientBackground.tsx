import React from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { palette } from "../../theme/theme";

const { width, height } = Dimensions.get("window");

export const GradientBackground = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.container}>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={["#050914", "#0A1120", "#0D1426", "#050914"]}
        locations={[0, 0.35, 0.72, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <LinearGradient
        colors={["rgba(121, 167, 255, 0.22)", "rgba(121, 167, 255, 0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.glowTop}
      />
      <LinearGradient
        colors={["rgba(231, 201, 140, 0.18)", "rgba(231, 201, 140, 0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.glowBottom}
      />
      <View style={styles.orbitOne} />
      <View style={styles.orbitTwo} />
      <View style={styles.gridHorizontal} />
      <View style={styles.gridVertical} />
    </View>

    <View style={styles.content}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: palette.background,
  },
  content: {
    flex: 1,
  },
  glowTop: {
    position: "absolute",
    width: width * 0.92,
    height: width * 0.92,
    borderRadius: width,
    right: -width * 0.26,
    top: -width * 0.3,
  },
  glowBottom: {
    position: "absolute",
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: width,
    left: -width * 0.24,
    bottom: -width * 0.26,
  },
  orbitOne: {
    position: "absolute",
    right: 32,
    top: height * 0.18,
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  orbitTwo: {
    position: "absolute",
    left: 20,
    top: height * 0.58,
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 1,
    borderColor: "rgba(231, 201, 140, 0.12)",
  },
  gridHorizontal: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    height: height,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(255,255,255,0.03)",
    opacity: 0.4,
    transform: [{ scaleY: 1.4 }],
  },
  gridVertical: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: width * 0.22,
    width: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
});
