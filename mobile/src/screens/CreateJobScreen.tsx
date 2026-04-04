import React, { useMemo, useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Briefcase,
  Calendar,
  CheckCircle,
  Info,
  Sparkles,
  X,
} from "lucide-react-native";
import { AppShell } from "../components/layout/AppShell";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Reveal } from "../components/ui/Reveal";
import { TextField } from "../components/ui/TextField";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { formatDateInput, getDatePickerValue, parseDateValue } from "../lib/date";
import { fonts, palette, radii, shadows } from "../theme/theme";
import type { RootStackParamList } from "../navigation/types";

const MIN_DESCRIPTION_WORDS = 15;
const MAX_DESCRIPTION_WORDS = 300;

const countWords = (value: string) =>
  value
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

type Props = NativeStackScreenProps<RootStackParamList, "CreateJob">;

export const CreateJobScreen = ({ navigation }: Props) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [loading, setLoading] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const descriptionWordCount = useMemo(() => countWords(description), [description]);

  const addSkill = () => {
    const value = skillInput.trim();
    if (value && !skills.includes(value)) {
      setSkills((prev) => [...prev, value]);
      setSkillInput("");
    }
  };

  const onDateChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setPickerVisible(false);
    }
    if (selectedDate) {
      setDeadline(formatDateInput(selectedDate));
    }
  };

  const handleSubmit = async () => {
    const parsedDeadline = parseDateValue(deadline);
    const parsedBudget = Number(budget);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!title || !description || !budget || !deadline) {
      toast({ title: "Missing fields", description: "Fill all required fields.", variant: "destructive" });
      return;
    }

    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      toast({
        title: "Invalid budget",
        description: "Enter a valid budget greater than zero.",
        variant: "destructive",
      });
      return;
    }

    if (!parsedDeadline) {
      toast({
        title: "Invalid deadline",
        description: "Use a valid date in YYYY-MM-DD format.",
        variant: "destructive",
      });
      return;
    }

    if (parsedDeadline.getTime() < today.getTime()) {
      toast({
        title: "Deadline already passed",
        description: "Choose today or a future date.",
        variant: "destructive",
      });
      return;
    }

    if (descriptionWordCount < MIN_DESCRIPTION_WORDS) {
      toast({
        title: "Description too short",
        description: `Please write at least ${MIN_DESCRIPTION_WORDS} words in the description.`,
        variant: "destructive",
      });
      return;
    }

    if (descriptionWordCount > MAX_DESCRIPTION_WORDS) {
      toast({
        title: "Description too long",
        description: `Please keep the description within ${MAX_DESCRIPTION_WORDS} words.`,
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await api.jobs.create({
        title: title.trim(),
        description: description.trim(),
        skills,
        budget: parsedBudget,
        deadline: formatDateInput(parsedDeadline),
        deliverables: deliverables.trim(),
      });
      toast({ title: "Job posted", description: "Your listing is now live." });
      navigation.navigate("Jobs");
    } catch (err) {
      toast({
        title: "Unable to post job",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== "poster") {
    return (
      <AppShell title="Post Job" activeKey="CreateJob">
        <Card>
          <View style={styles.restrictedContainer}>
            <View style={styles.restrictedIcon}>
              <Info size={24} color={palette.primary} strokeWidth={2} />
            </View>
            <Text style={styles.restrictedTitle}>Poster access required</Text>
            <Text style={styles.mutedText}>
              Switch to poster mode from the top controls to create a listing.
            </Text>
          </View>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell title="Post Job" activeKey="CreateJob">
      <Reveal>
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.heroIcon}>
              <Briefcase size={22} color={palette.primaryForeground} strokeWidth={2.2} />
            </View>
            <View style={styles.heroCopy}>
              <Text style={styles.heroTag}>New campus listing</Text>
              <Text style={styles.heroTitle}>Describe the project like a serious brief.</Text>
              <Text style={styles.heroSubtitle}>
                Strong scope, clean deliverables, fair budget, and a real deadline create better proposals.
              </Text>
            </View>
          </View>
        </View>
      </Reveal>

      <Reveal delay={70}>
        <Card variant="elevated">
          <View style={styles.form}>
            <TextField
              label="Job Title"
              placeholder="Design brochure for coding club"
              value={title}
              onChangeText={setTitle}
            />

            <TextField
              label="Description"
              placeholder="Describe expectations, context, scope, and acceptance criteria..."
              value={description}
              onChangeText={setDescription}
              multiline
              helperText={`${descriptionWordCount} words (${MIN_DESCRIPTION_WORDS}-${MAX_DESCRIPTION_WORDS})`}
            />

            <View style={styles.fieldGroup}>
              <TextField
                label="Required Skills"
                placeholder="Add one skill at a time"
                value={skillInput}
                onChangeText={setSkillInput}
                onSubmitEditing={addSkill}
              />
              <Button variant="outline" onPress={addSkill}>
                Add Skill
              </Button>
            </View>

            {skills.length > 0 ? (
              <View style={styles.skillWrap}>
                {skills.map((skill) => (
                  <Pressable
                    key={skill}
                    onPress={() => setSkills((prev) => prev.filter((value) => value !== skill))}
                    style={({ pressed }) => [styles.skillChip, pressed && styles.pressed]}
                  >
                    <Text style={styles.skillLabel}>{skill}</Text>
                    <X size={14} color={palette.primary} strokeWidth={2.4} />
                  </Pressable>
                ))}
              </View>
            ) : null}

            <TextField
              label="Budget (₹)"
              placeholder="2000"
              keyboardType="numeric"
              value={budget}
              onChangeText={setBudget}
            />

            <View style={styles.deadlineGroup}>
              <View style={styles.deadlineField}>
                <TextField
                  label="Deadline"
                  placeholder="YYYY-MM-DD"
                  value={deadline}
                  onChangeText={setDeadline}
                />
              </View>
              <View style={styles.deadlineButton}>
                <Button variant="outline" onPress={() => setPickerVisible(true)}>
                  <Calendar size={16} color={palette.foreground} strokeWidth={2.2} />
                  Pick
                </Button>
              </View>
            </View>

            <TextField
              label="Deliverables"
              placeholder="What exactly should be delivered?"
              value={deliverables}
              onChangeText={setDeliverables}
              multiline
            />

            <View style={styles.submitSection}>
              <Button onPress={handleSubmit} loading={loading} size="lg" variant="accent">
                <Sparkles size={16} color={palette.accentForeground} strokeWidth={2} />
                Publish Job
              </Button>
            </View>
          </View>
        </Card>
      </Reveal>

      {pickerVisible && Platform.OS === "android" ? (
        <DateTimePicker
          value={getDatePickerValue(deadline)}
          mode="date"
          onChange={onDateChange}
          minimumDate={new Date()}
        />
      ) : null}

      <Modal
        visible={pickerVisible && Platform.OS === "ios"}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalScrim} onPress={() => setPickerVisible(false)} />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Calendar size={20} color={palette.primary} strokeWidth={2.2} />
              <Text style={styles.modalTitle}>Select deadline</Text>
            </View>
            <DateTimePicker
              value={getDatePickerValue(deadline)}
              mode="date"
              display="spinner"
              onChange={onDateChange}
              minimumDate={new Date()}
            />
            <Button onPress={() => setPickerVisible(false)} size="lg">
              <CheckCircle size={16} color={palette.primaryForeground} strokeWidth={2} />
              Confirm date
            </Button>
          </View>
        </View>
      </Modal>
    </AppShell>
  );
};

const styles = StyleSheet.create({
  restrictedContainer: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 20,
  },
  restrictedIcon: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    backgroundColor: "rgba(231, 201, 140, 0.1)",
  },
  restrictedTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    color: palette.foreground,
  },
  mutedText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.mutedForeground,
    textAlign: "center",
  },
  heroCard: {
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    backgroundColor: "rgba(14, 20, 36, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 22,
    ...shadows.card,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  heroIcon: {
    width: 54,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.lg,
    backgroundColor: palette.primary,
  },
  heroCopy: {
    flex: 1,
    gap: 6,
  },
  heroTag: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: palette.primary,
  },
  heroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -1,
    color: palette.foreground,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: palette.secondaryForeground,
  },
  form: {
    gap: 18,
  },
  fieldGroup: {
    gap: 10,
  },
  skillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillChip: {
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
  skillLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: palette.primary,
  },
  deadlineGroup: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-end",
  },
  deadlineField: {
    flex: 1,
  },
  deadlineButton: {
    paddingBottom: 4,
  },
  submitSection: {
    marginTop: 8,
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
    borderRadius: radii.xxl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: palette.surfaceStrong,
    padding: 24,
    gap: 20,
    ...shadows.modal,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  modalTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    letterSpacing: -0.4,
    color: palette.foreground,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
