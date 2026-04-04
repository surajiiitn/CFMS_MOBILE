import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bell, Sparkles, X } from "lucide-react-native";
import type { NotificationItem } from "../../types/cfms";
import { Button } from "../ui/Button";
import { fonts, palette, radii, shadows } from "../../theme/theme";

export const NotificationSheet = ({
  visible,
  notifications,
  onClose,
  onMarkAllRead,
}: {
  visible: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
}) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.scrim} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 14) + 12 }]}>
          <View style={styles.header}>
            <View style={styles.titleWrap}>
              <View style={styles.titleIcon}>
                <Bell size={18} color={palette.primary} />
              </View>
              <View>
                <Text style={styles.title}>Notifications</Text>
                <Text style={styles.subtitle}>Activity from proposals, chat, and delivery</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <X size={18} color={palette.foreground} />
            </Pressable>
          </View>

          {notifications.length > 0 ? (
            <Button size="sm" variant="outline" onPress={onMarkAllRead}>
              Mark all read
            </Button>
          ) : null}

          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {notifications.length === 0 ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <Sparkles size={18} color={palette.accent} strokeWidth={2.2} />
                </View>
                <Text style={styles.emptyTitle}>Nothing new right now</Text>
                <Text style={styles.empty}>You’re fully caught up.</Text>
              </View>
            ) : (
              notifications.map((notification) => (
                <View key={notification.id} style={[styles.item, !notification.read && styles.itemUnread]}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>{notification.title}</Text>
                    {!notification.read ? <View style={styles.unreadDot} /> : null}
                  </View>
                  <Text style={styles.itemDescription}>{notification.description}</Text>
                  <Text style={styles.itemTime}>{notification.time}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(4, 8, 16, 0.56)",
  },
  scrim: {
    flex: 1,
  },
  sheet: {
    maxHeight: "78%",
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderCurve: "continuous",
    backgroundColor: palette.surfaceStrong,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    paddingHorizontal: 20,
    paddingTop: 18,
    gap: 14,
    ...shadows.modal,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  titleIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    backgroundColor: "rgba(231, 201, 140, 0.1)",
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 20,
    letterSpacing: -0.5,
    color: palette.foreground,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: palette.mutedForeground,
  },
  closeButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  list: {
    gap: 10,
    paddingBottom: 12,
  },
  item: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 14,
    gap: 6,
  },
  itemUnread: {
    backgroundColor: "rgba(121, 167, 255, 0.08)",
    borderColor: "rgba(121, 167, 255, 0.16)",
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  itemTitle: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.foreground,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primary,
  },
  itemDescription: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: palette.secondaryForeground,
  },
  itemTime: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    color: palette.mutedForeground,
  },
  emptyState: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 28,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
    backgroundColor: "rgba(121, 167, 255, 0.1)",
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: palette.foreground,
  },
  empty: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
    textAlign: "center",
  },
});
