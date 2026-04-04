import React, { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { fonts, palette, radii } from "../../theme/theme";

type TextFieldProps = TextInputProps & {
  label?: string;
  helperText?: string;
  errorText?: string;
  leftIcon?: React.ReactNode;
  multiline?: boolean;
};

export const TextField = ({
  label,
  helperText,
  errorText,
  leftIcon,
  multiline = false,
  style,
  onFocus,
  onBlur,
  ...props
}: TextFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const focusInput = () => {
    if (props.editable === false) return;
    inputRef.current?.focus();
  };

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        accessible={false}
        onPress={focusInput}
        disabled={props.editable === false}
        style={[
          styles.inputShell,
          multiline && styles.inputShellMultiline,
          isFocused && styles.focusedShell,
          Boolean(errorText) && styles.errorShell,
        ]}
      >
        {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
        <TextInput
          ref={inputRef}
          placeholderTextColor={palette.mutedForeground}
          selectionColor={palette.primary}
          style={[
            styles.input,
            leftIcon ? styles.inputWithIcon : undefined,
            multiline && styles.multiline,
            style,
          ]}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
      </Pressable>
      {errorText ? (
        <Text style={styles.errorText}>{errorText}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: palette.mutedForeground,
  },
  inputShell: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.03)",
    paddingHorizontal: 16,
  },
  inputShellMultiline: {
    alignItems: "flex-start",
    paddingTop: 16,
    paddingBottom: 16,
  },
  focusedShell: {
    borderColor: "rgba(231, 201, 140, 0.5)",
    backgroundColor: "rgba(255,255,255,0.04)",
    shadowColor: palette.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },
  input: {
    flex: 1,
    minHeight: 24,
    color: palette.foreground,
    fontFamily: fonts.body,
    fontSize: 15,
    paddingVertical: 8,
  },
  inputWithIcon: {
    paddingLeft: 12,
  },
  multiline: {
    minHeight: 108,
    lineHeight: 22,
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.9,
  },
  helperText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: palette.mutedForeground,
  },
  errorText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: palette.destructive,
  },
  errorShell: {
    borderColor: "rgba(255, 131, 153, 0.45)",
    backgroundColor: palette.destructiveSoft,
  },
});
