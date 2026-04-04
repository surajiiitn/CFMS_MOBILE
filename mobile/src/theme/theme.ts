import { Platform, TextStyle, ViewStyle } from "react-native";

// Premium executive campus system: graphite base, metallic highlights, restrained neon.
export const palette = {
  background: "#070B14",
  backgroundSecondary: "#0B1220",
  foreground: "#F5F7FB",
  card: "#111A2C",
  cardMuted: "#0C1424",
  surface: "rgba(20, 29, 47, 0.82)",
  surfaceStrong: "#151F35",
  surfaceSoft: "rgba(255, 255, 255, 0.04)",
  primary: "#E7C98C",
  primaryForeground: "#121826",
  secondary: "#1A2440",
  secondaryForeground: "#D9E1F0",
  muted: "#202C47",
  mutedForeground: "#8D99B4",
  accent: "#79A7FF",
  accentForeground: "#F8FBFF",
  success: "#4FD1A5",
  successSoft: "rgba(79, 209, 165, 0.14)",
  warning: "#F4B45C",
  warningSoft: "rgba(244, 180, 92, 0.14)",
  destructive: "#FF8399",
  destructiveSoft: "rgba(255, 131, 153, 0.14)",
  border: "#24314E",
  borderStrong: "#304061",
  sidebar: "#0A1020",
  sidebarAccent: "#121B31",
  sidebarForeground: "#F4F7FB",
  overlay: "rgba(4, 8, 16, 0.72)",
  amberSurface: "rgba(231, 201, 140, 0.14)",
  amberBorder: "rgba(231, 201, 140, 0.3)",
  amberText: "#E7C98C",
  emeraldSurface: "rgba(79, 209, 165, 0.14)",
  emeraldBorder: "rgba(79, 209, 165, 0.28)",
  emeraldText: "#7FE1BC",
  violet: "#A791FF",
  violetSoft: "rgba(167, 145, 255, 0.14)",
  rose: "#FF8BAA",
  roseSoft: "rgba(255, 139, 170, 0.14)",
  cyan: "#7ED6F8",
  cyanSoft: "rgba(126, 214, 248, 0.14)",
} as const;

export const radii = {
  xs: 8,
  sm: 14,
  md: 18,
  lg: 24,
  xl: 30,
  xxl: 38,
  pill: 999,
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const fonts = {
  body: "DMSans_400Regular",
  bodySemiBold: "DMSans_500Medium",
  bodyBold: "DMSans_700Bold",
  display: "SpaceGrotesk_700Bold",
  displayBold: "SpaceGrotesk_700Bold",
  mono: "SpaceMono_400Regular",
};

export const shadows = {
  sm: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: Platform.OS === "ios" ? 0.14 : 0,
    shadowRadius: 18,
    elevation: Platform.OS === "android" ? 4 : 0,
  } satisfies ViewStyle,
  card: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: Platform.OS === "ios" ? 0.22 : 0,
    shadowRadius: 30,
    elevation: Platform.OS === "android" ? 10 : 0,
  } satisfies ViewStyle,
  cardHover: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 28 },
    shadowOpacity: Platform.OS === "ios" ? 0.3 : 0,
    shadowRadius: 40,
    elevation: Platform.OS === "android" ? 14 : 0,
  } satisfies ViewStyle,
  modal: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 36 },
    shadowOpacity: Platform.OS === "ios" ? 0.34 : 0,
    shadowRadius: 56,
    elevation: Platform.OS === "android" ? 18 : 0,
  } satisfies ViewStyle,
  glow: {
    shadowColor: palette.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: Platform.OS === "ios" ? 0.28 : 0,
    shadowRadius: 26,
    elevation: Platform.OS === "android" ? 8 : 0,
  } satisfies ViewStyle,
};

export const textPresets = {
  hero: {
    fontFamily: fonts.displayBold,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1.8,
    color: palette.foreground,
  } satisfies TextStyle,
  displayLarge: {
    fontFamily: fonts.displayBold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1.1,
    color: palette.foreground,
  } satisfies TextStyle,
  display: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.7,
    color: palette.foreground,
  } satisfies TextStyle,
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    lineHeight: 24,
    color: palette.foreground,
  } satisfies TextStyle,
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: palette.foreground,
  } satisfies TextStyle,
  bodyLarge: {
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 26,
    color: palette.foreground,
  } satisfies TextStyle,
  caption: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.3,
    color: palette.mutedForeground,
  } satisfies TextStyle,
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: palette.mutedForeground,
  } satisfies TextStyle,
};
