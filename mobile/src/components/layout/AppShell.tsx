import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowLeftRight,
  Bell,
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  PlusCircle,
  User,
} from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api } from "../../lib/api";
import { RootStackParamList } from "../../navigation/types";
import type { NotificationItem } from "../../types/cfms";
import { Avatar } from "../Avatar";
import { Button } from "../ui/Button";
import { Reveal } from "../ui/Reveal";
import { ConnectionBadge } from "./ConnectionBadge";
import { GradientBackground } from "./GradientBackground";
import { NotificationSheet } from "./NotificationSheet";
import { fonts, palette, radii, shadows } from "../../theme/theme";

const dockItems = [
  { key: "Dashboard", label: "Home", icon: LayoutDashboard },
  { key: "Jobs", label: "Jobs", icon: BriefcaseBusiness },
  { key: "CreateJob", label: "Post", icon: PlusCircle },
  { key: "Workspace", label: "Work", icon: FolderKanban },
  { key: "Profile", label: "Profile", icon: User },
] as const;

export const AppShell = ({
  title,
  activeKey,
  children,
  scroll = true,
  contentContainerStyle,
}: {
  title: string;
  activeKey: keyof RootStackParamList;
  children: React.ReactNode;
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { user, switchRole } = useAuth();
  const { toast } = useToast();
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [switchingRole, setSwitchingRole] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchNotifications = async () => {
      try {
        const data = await api.notifications.list();
        if (!active) return;
        setNotifications(data.notifications);
        setUnread(data.unreadCount);
      } catch {
        if (!active) return;
        setNotifications([]);
        setUnread(0);
      }
    };

    fetchNotifications().catch(() => null);
    const interval = globalThis.setInterval(() => {
      fetchNotifications().catch(() => null);
    }, 30000);

    return () => {
      active = false;
      globalThis.clearInterval(interval);
    };
  }, [user?.id]);

  const markAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications((current) => current.map((item) => ({ ...item, read: true })));
      setUnread(0);
    } catch {
      toast({
        title: "Unable to update notifications",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSwitchRole = async () => {
    setSwitchingRole(true);
    try {
      await switchRole();
      toast({ title: "Role updated" });
    } catch (error) {
      toast({
        title: "Unable to switch role",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSwitchingRole(false);
    }
  };

  const bottomInset = Math.max(insets.bottom, 18) + 94;
  const dockBottom = Math.max(insets.bottom, 12);

  const content = (
    <View style={styles.screen}>
      <Reveal>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) + 4 }]}>
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <View style={styles.titleWrap}>
                <View style={styles.eyebrowRow}>
                  <GraduationCap size={14} color={palette.primary} strokeWidth={2.2} />
                  <Text style={styles.eyebrow}>CFMS Work OS</Text>
                </View>
                <Text numberOfLines={1} style={styles.title}>
                  {title}
                </Text>
                <Text numberOfLines={1} style={styles.subtitle}>
                  {user?.role === "poster" ? "Poster command deck" : "Freelancer command deck"}
                </Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <Pressable onPress={() => setNotificationsVisible(true)} style={styles.iconButton}>
                <Bell size={18} color={palette.foreground} strokeWidth={2} />
                {unread > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{unread > 9 ? "9+" : unread}</Text>
                  </View>
                ) : null}
              </Pressable>
              <Pressable onPress={() => navigation.navigate("Profile")} style={styles.avatarButton}>
                <Avatar uri={user?.avatar} name={user?.name} size={42} />
              </Pressable>
            </View>
          </View>

          <View style={styles.headerRail}>
            <ConnectionBadge />
            <Button size="sm" variant="soft" loading={switchingRole} onPress={handleSwitchRole}>
              <ArrowLeftRight size={14} color={palette.foreground} strokeWidth={2.2} />
              {user?.role === "poster" ? "Poster" : "Freelancer"}
            </Button>
          </View>
        </View>
      </Reveal>

      {scroll ? (
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: bottomInset },
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.staticContent,
            { paddingBottom: bottomInset },
            contentContainerStyle,
          ]}
        >
          {children}
        </View>
      )}

      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <View style={[styles.dockWrap, { bottom: dockBottom }]}>
          <View style={styles.dock}>
            {dockItems.map((item) => {
              const active = activeKey === item.key;

              return (
                <Pressable
                  key={item.key}
                  onPress={() => navigation.navigate(item.key)}
                  style={({ pressed }) => [
                    styles.dockItem,
                    active && styles.dockItemActive,
                    pressed && styles.dockItemPressed,
                  ]}
                >
                  <item.icon
                    size={18}
                    color={active ? palette.background : palette.mutedForeground}
                    strokeWidth={2.2}
                  />
                  <Text style={[styles.dockLabel, active && styles.dockLabelActive]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <NotificationSheet
        visible={notificationsVisible}
        notifications={notifications}
        onClose={() => setNotificationsVisible(false)}
        onMarkAllRead={() => {
          markAllRead().catch(() => null);
        }}
      />
    </View>
  );

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
      >
        {content}
      </KeyboardAvoidingView>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    gap: 18,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  titleWrap: {
    flex: 1,
    gap: 4,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: palette.primary,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    letterSpacing: -0.9,
    color: palette.foreground,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: palette.mutedForeground,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  badge: {
    position: "absolute",
    top: 7,
    right: 7,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    backgroundColor: palette.primary,
    paddingHorizontal: 4,
  },
  badgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: palette.primaryForeground,
  },
  avatarButton: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 2,
  },
  headerRail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  scrollContent: {
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  staticContent: {
    flex: 1,
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  dockWrap: {
    position: "absolute",
    right: 20,
    left: 20,
  },
  dock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(14, 20, 36, 0.92)",
    paddingHorizontal: 10,
    paddingVertical: 10,
    ...shadows.modal,
  },
  dockItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    paddingVertical: 10,
  },
  dockItemActive: {
    backgroundColor: palette.primary,
  },
  dockItemPressed: {
    opacity: 0.88,
  },
  dockLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: palette.mutedForeground,
  },
  dockLabelActive: {
    color: palette.primaryForeground,
  },
});
