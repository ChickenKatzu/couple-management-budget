import React from "react";
import { View, StyleSheet } from "react-native";
import { colors, radius } from "../theme";

export default function ProgressBar({ percent, color }) {
  const pct = Math.min(Math.max(percent, 0), 1);
  let c = color || colors.safe;
  if (!color) {
    if (pct >= 1) c = colors.danger;
    else if (pct >= 0.85) c = colors.warning;
    else c = colors.safe;
  }
  return (
    <View style={styles.track}>
      <View
        style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: c }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: radius.sm,
    overflow: "hidden",
    marginTop: 6,
  },
  fill: { height: "100%", borderRadius: radius.sm },
});
