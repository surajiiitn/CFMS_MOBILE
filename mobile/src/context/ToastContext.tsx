import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts, palette, radii, shadows } from "../theme/theme";

type ToastVariant = "default" | "destructive";

type ToastInput = {
  title: string;
  description?: string;
  variant?: ToastVariant;
};

type ToastItem = ToastInput & { id: number };

type ToastContextValue = {
  toast: (input: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const insets = useSafeAreaInsets();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const item: ToastItem = {
        id: Date.now() + Math.round(Math.random() * 1000),
        ...input,
      };

      setToasts((current) => [...current.slice(-2), item]);
      globalThis.setTimeout(() => dismiss(item.id), 3200);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View
        pointerEvents="box-none"
        style={[styles.container, { top: Math.max(insets.top, 12) + 4, bottom: Math.max(insets.bottom, 12) }]}
      >
        {toasts.map((item) => {
          const destructive = item.variant === "destructive";
          return (
            <Pressable
              key={item.id}
              onPress={() => dismiss(item.id)}
              style={[
                styles.toast,
                destructive ? styles.toastDestructive : styles.toastDefault,
              ]}
            >
              <Text style={[styles.title, destructive && styles.textOnDark]}>{item.title}</Text>
              {item.description ? (
                <Text style={[styles.description, destructive && styles.textMutedOnDark]}>
                  {item.description}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 16,
    right: 16,
    gap: 10,
  },
  toast: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    ...shadows.modal,
  },
  toastDefault: {
    backgroundColor: palette.card,
    borderColor: palette.border,
  },
  toastDestructive: {
    backgroundColor: palette.destructive,
    borderColor: palette.destructive,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.foreground,
  },
  description: {
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: palette.mutedForeground,
  },
  textOnDark: {
    color: palette.accentForeground,
  },
  textMutedOnDark: {
    color: "rgba(255,255,255,0.9)",
  },
});
