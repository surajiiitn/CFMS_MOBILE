import React, { useEffect, useState } from "react";
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Code2, Edit, Globe, Sparkles, X } from "lucide-react-native";
import { AppShell } from "../components/layout/AppShell";
import { Avatar } from "../components/Avatar";
import { RatingStars } from "../components/RatingStars";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Reveal } from "../components/ui/Reveal";
import { TextField } from "../components/ui/TextField";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { normalizeExternalUrl } from "../lib/url";
import type { User } from "../types/cfms";
import { fonts, palette, radii, shadows } from "../theme/theme";

export const ProfileScreen = () => {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [editOpen, setEditOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<User | null>(user);

  const [bio, setBio] = useState(user?.bio || "");
  const [github, setGithub] = useState(user?.github || "");
  const [portfolio, setPortfolio] = useState(user?.portfolio || "");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>(user?.skills || []);

  useEffect(() => {
    setProfile(user);
    setBio(user?.bio || "");
    setGithub(user?.github || "");
    setPortfolio(user?.portfolio || "");
    setSkills(user?.skills || []);
  }, [user]);

  const addSkill = () => {
    const value = skillInput.trim();
    if (value && !skills.includes(value)) {
      setSkills((prev) => [...prev, value]);
      setSkillInput("");
    }
  };

  const handleOpenExternalUrl = async (rawUrl: string) => {
    const url = normalizeExternalUrl(rawUrl);
    if (!url) {
      toast({
        title: "Invalid link",
        description: "Please enter a valid URL including the site name.",
        variant: "destructive",
      });
      return;
    }

    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      toast({
        title: "Unable to open link",
        description: "This link is not supported on this device.",
        variant: "destructive",
      });
      return;
    }

    await Linking.openURL(url);
  };

  const saveProfile = async () => {
    const nextGithub = github.trim() ? normalizeExternalUrl(github) : "";
    const nextPortfolio = portfolio.trim() ? normalizeExternalUrl(portfolio) : "";

    if (github.trim() && !nextGithub) {
      toast({
        title: "Invalid GitHub URL",
        description: "Please enter a valid GitHub link.",
        variant: "destructive",
      });
      return;
    }

    if (portfolio.trim() && !nextPortfolio) {
      toast({
        title: "Invalid portfolio URL",
        description: "Please enter a valid portfolio link.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const data = await api.users.updateMe({
        bio,
        github: nextGithub,
        portfolio: nextPortfolio,
        skills,
      });
      setProfile(data.user);
      setEditOpen(false);
      await refreshUser();
      toast({ title: "Profile updated" });
    } catch (err) {
      toast({
        title: "Unable to update profile",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!profile) {
    return (
      <AppShell title="Profile" activeKey="Profile">
        <Card>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingDot} />
            <Text style={styles.mutedText}>Loading profile...</Text>
          </View>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell title="Profile" activeKey="Profile">
      <Reveal>
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.avatarWrap}>
              <Avatar uri={profile.avatar} name={profile.name} size={104} />
              <View style={styles.avatarBadge}>
                <Sparkles size={14} color={palette.primaryForeground} strokeWidth={2.2} />
              </View>
            </View>

            <View style={styles.heroInfo}>
              <Text style={styles.name}>{profile.name}</Text>
              <Text style={styles.meta}>
                {profile.branch || "Campus"}
                {profile.year ? ` • Year ${profile.year}` : ""}
              </Text>
              <Text style={styles.email}>{profile.email}</Text>

              <View style={styles.ratingContainer}>
                <RatingStars rating={profile.rating} size={16} />
                <Text style={styles.ratingValue}>{profile.rating.toFixed(1)}</Text>
              </View>
            </View>
          </View>

          <Button variant="outline" onPress={() => setEditOpen(true)} style={styles.editButton}>
            <Edit size={16} color={palette.foreground} strokeWidth={2.1} />
            Edit Profile
          </Button>
        </View>
      </Reveal>

      <Reveal delay={70}>
        <Card>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>About</Text>
          </View>
          <Text style={styles.bioText}>{profile.bio || "No bio added yet. Tell others about yourself."}</Text>
        </Card>
      </Reveal>

      <Reveal delay={100}>
        <Card>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text style={styles.skillCount}>{(profile.skills || []).length}</Text>
          </View>
          <View style={styles.skillWrap}>
            {(profile.skills || []).length > 0 ? (
              profile.skills.map((skill) => (
                <View key={skill} style={styles.skillChip}>
                  <Text style={styles.skillLabel}>{skill}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.mutedText}>No skills added yet.</Text>
            )}
          </View>
        </Card>
      </Reveal>

      {(profile.github || profile.portfolio) ? (
        <Reveal delay={130}>
          <Card>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Links</Text>
            </View>
            <View style={styles.linksGrid}>
              {profile.github ? (
                <Pressable
                  style={({ pressed }) => [styles.linkCard, pressed && styles.pressed]}
                  onPress={() => handleOpenExternalUrl(profile.github)}
                >
                  <View style={styles.linkIcon}>
                    <Code2 size={20} color={palette.foreground} strokeWidth={2} />
                  </View>
                  <View style={styles.linkContent}>
                    <Text style={styles.linkTitle}>GitHub</Text>
                    <Text style={styles.linkUrl} numberOfLines={1}>
                      Open profile
                    </Text>
                  </View>
                </Pressable>
              ) : null}
              {profile.portfolio ? (
                <Pressable
                  style={({ pressed }) => [styles.linkCard, pressed && styles.pressed]}
                  onPress={() => handleOpenExternalUrl(profile.portfolio)}
                >
                  <View style={[styles.linkIcon, styles.linkIconAlt]}>
                    <Globe size={20} color={palette.primaryForeground} strokeWidth={2} />
                  </View>
                  <View style={styles.linkContent}>
                    <Text style={styles.linkTitle}>Portfolio</Text>
                    <Text style={styles.linkUrl} numberOfLines={1}>
                      Open website
                    </Text>
                  </View>
                </Pressable>
              ) : null}
            </View>
          </Card>
        </Reveal>
      ) : null}

      <Modal visible={editOpen} transparent animationType="fade" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalScrim} onPress={() => setEditOpen(false)} />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit profile</Text>
              <Pressable onPress={() => setEditOpen(false)} style={styles.closeButton}>
                <X size={20} color={palette.mutedForeground} strokeWidth={2} />
              </Pressable>
            </View>
            <ScrollView
              keyboardShouldPersistTaps="always"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalContent}
            >
              <TextField
                label="Bio"
                value={bio}
                onChangeText={setBio}
                multiline
                placeholder="Tell others about yourself..."
              />
              <TextField
                label="GitHub URL"
                value={github}
                onChangeText={setGithub}
                autoCapitalize="none"
                placeholder="https://github.com/username"
              />
              <TextField
                label="Portfolio URL"
                value={portfolio}
                onChangeText={setPortfolio}
                autoCapitalize="none"
                placeholder="https://yoursite.com"
              />
              <TextField
                label="Add Skill"
                placeholder="Type a skill and press add"
                value={skillInput}
                onChangeText={setSkillInput}
                onSubmitEditing={addSkill}
              />
              <Button variant="outline" onPress={addSkill}>
                Add Skill
              </Button>
              {skills.length > 0 ? (
                <View style={styles.skillWrap}>
                  {skills.map((skill) => (
                    <Pressable
                      key={skill}
                      onPress={() => setSkills((prev) => prev.filter((item) => item !== skill))}
                    >
                      <View style={styles.skillChipAccent}>
                        <Text style={styles.skillLabelAccent}>{skill}</Text>
                        <X size={12} color={palette.primary} strokeWidth={2.5} />
                      </View>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              <View style={styles.modalActions}>
                <Button onPress={saveProfile} loading={loading} size="lg">
                  Save Changes
                </Button>
                <Button variant="ghost" onPress={() => setEditOpen(false)}>
                  Cancel
                </Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </AppShell>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primary,
  },
  heroCard: {
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(14, 20, 36, 0.82)",
    padding: 24,
    gap: 20,
    ...shadows.card,
  },
  heroTop: {
    alignItems: "center",
    gap: 20,
  },
  avatarWrap: {
    position: "relative",
  },
  avatarBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.primary,
    borderWidth: 3,
    borderColor: palette.card,
  },
  heroInfo: {
    alignItems: "center",
    gap: 6,
  },
  name: {
    fontFamily: fonts.displayBold,
    fontSize: 30,
    color: palette.foreground,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  email: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.secondaryForeground,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: "rgba(231, 201, 140, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(231, 201, 140, 0.14)",
  },
  ratingValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.primary,
  },
  editButton: {
    alignSelf: "stretch",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 19,
    color: palette.foreground,
  },
  skillCount: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: palette.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: "rgba(231, 201, 140, 0.08)",
  },
  bioText: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: palette.secondaryForeground,
  },
  mutedText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.mutedForeground,
  },
  skillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillChip: {
    borderRadius: radii.pill,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  skillLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: palette.secondaryForeground,
  },
  linksGrid: {
    gap: 12,
  },
  linkCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  linkIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    backgroundColor: "rgba(121, 167, 255, 0.12)",
  },
  linkIconAlt: {
    backgroundColor: palette.primary,
  },
  linkContent: {
    flex: 1,
    gap: 2,
  },
  linkTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: palette.foreground,
  },
  linkUrl: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: palette.mutedForeground,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: "rgba(4, 8, 16, 0.6)",
  },
  modalScrim: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    maxHeight: "85%",
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: palette.surfaceStrong,
    overflow: "hidden",
    ...shadows.modal,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  modalTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    letterSpacing: -0.5,
    color: palette.foreground,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.sm,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  modalContent: {
    padding: 24,
    gap: 18,
  },
  modalActions: {
    gap: 10,
    marginTop: 8,
  },
  skillChipAccent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "rgba(231, 201, 140, 0.22)",
    backgroundColor: "rgba(231, 201, 140, 0.1)",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  skillLabelAccent: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: palette.primary,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
