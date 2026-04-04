import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import {
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  User,
  X,
} from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "../Avatar";
import { RootStackParamList } from "../../navigation/types";
import { fonts, palette, radii } from "../../theme/theme";

const items = [
  { key: "Dashboard", label: "Dashboard", description: "Overview", icon: LayoutDashboard },
  { key: "Jobs", label: "Browse Jobs", description: "Find gigs", icon: BriefcaseBusiness },
  { key: "CreateJob", label: "Post Job", description: "Create listing", icon: PlusCircle },
  { key: "Workspace", label: "Workspace", description: "Live progress", icon: FolderKanban },
  { key: "Profile", label: "Profile", description: "Your account", icon: User },
] as const;

export const SidebarDrawer = ({
  visible,
  activeKey,
  userName,
  userRole,
  userAvatar,
  onClose,
  onLogout,
}: {
  visible: boolean;
  activeKey: keyof RootStackParamList;
  userName?: string;
  userRole?: "poster" | "freelancer";
  userAvatar?: string;
  onClose: () => void;
  onLogout: () => void;
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.scrim} onPress={onClose} />
        <View
          style={[
            styles.drawer,
            {
              paddingTop: Math.max(insets.top, 22) + 18,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <GraduationCap size={18} color={palette.accentForeground} />
              </View>
              <View>
                <Text style={styles.brandTitle}>CFMS</Text>
                <Text style={styles.brandSubtitle}>Campus work operating system</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <X size={18} color={palette.sidebarForeground} />
            </Pressable>
          </View>

          <View style={styles.nav}>
            {items.map((item) => {
              const active = activeKey === item.key;

              return (
                <Pressable
                  key={item.key}
                  onPress={() => {
                    onClose();
                    navigation.navigate(item.key);
                  }}
                  style={({ pressed }) => [
                    styles.navItem,
                    active && styles.navItemActive,
                    pressed && styles.navItemPressed,
                  ]}
                >
                  <item.icon
                    size={18}
                    color={active ? palette.background : "rgba(244,247,251,0.72)"}
                    strokeWidth={2.2}
                  />
                  <View style={styles.navCopy}>
                    <Text style={[styles.navTitle, active && styles.navTitleActive]}>{item.label}</Text>
                    <Text style={[styles.navDescription, active && styles.navDescriptionActive]}>
                      {item.description}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.footer}>
            <View style={styles.userCard}>
              <Avatar uri={userAvatar} name={userName} size={44} />
              <View style={styles.userCopy}>
                <Text numberOfLines={1} style={styles.userName}>
                  {userName || "User"}
                </Text>
                <Text style={styles.userRole}>
                  {userRole === "poster" ? "Poster account" : "Freelancer account"}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onLogout}
              style={({ pressed }) => [styles.logoutButton, pressed && styles.navItemPressed]}
            >
              <LogOut size={16} color={palette.sidebarForeground} />
              <Text style={styles.logoutLabel}>Logout</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(4, 8, 16, 0.5)",
  },
  scrim: {
    flex: 1,
  },
  drawer: {
    width: 316,
    backgroundColor: palette.sidebar,
    paddingHorizontal: 18,
    borderLeftWidth: 1,
    borderLeftColor: "rgba(255,255,255,0.06)",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  brandIcon: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.lg,
    borderCurve: "continuous",
    backgroundColor: palette.accent,
  },
  brandTitle: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: palette.sidebarForeground,
  },
  brandSubtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: "rgba(244,247,251,0.62)",
  },
  closeButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  nav: {
    marginTop: 28,
    gap: 10,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  navItemActive: {
    backgroundColor: palette.primary,
  },
  navItemPressed: {
    opacity: 0.88,
  },
  navCopy: {
    flex: 1,
    gap: 2,
  },
  navTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: "rgba(244,247,251,0.88)",
  },
  navTitleActive: {
    color: palette.background,
  },
  navDescription: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: "rgba(244,247,251,0.52)",
  },
  navDescriptionActive: {
    color: "rgba(18,24,38,0.72)",
  },
  footer: {
    marginTop: "auto",
    gap: 12,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.05)",
    padding: 12,
  },
  userCopy: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.sidebarForeground,
  },
  userRole: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: "rgba(244,247,251,0.64)",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    paddingVertical: 14,
  },
  logoutLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.sidebarForeground,
  },
});
