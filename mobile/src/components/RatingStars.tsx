import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Star } from "lucide-react-native";
import { palette } from "../theme/theme";

const STAR_ACTIVE = palette.primary;
const STAR_INACTIVE = "rgba(231, 201, 140, 0.18)";

export const RatingStars = ({
  rating,
  max = 5,
  size = 16,
  interactive = false,
  onChange,
}: {
  rating: number;
  max?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (value: number) => void;
}) => (
  <View style={styles.row}>
    {Array.from({ length: max }, (_, index) => {
      const active = index < Math.floor(rating);
      const partial = !active && index < rating;

      return (
        <Pressable key={index} disabled={!interactive} onPress={() => onChange?.(index + 1)}>
          <Star
            size={size}
            color={active || partial ? STAR_ACTIVE : STAR_INACTIVE}
            fill={active ? STAR_ACTIVE : "transparent"}
            strokeWidth={2}
          />
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
