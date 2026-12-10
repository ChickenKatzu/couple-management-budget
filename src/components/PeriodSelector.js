// src/components/PeriodSelector.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../theme";

export default function PeriodSelector({
  currentPeriod,
  periods,
  onChangePeriod,
}) {
  // Cari urutan index bulan saat ini di dalam array periods
  const currentIndex = periods.findIndex((p) => p.key === currentPeriod);

  // Fungsi untuk mundur ke bulan sebelumnya
  const handlePrev = () => {
    // Karena periods diurutkan dari yang terbaru ke terlama (reverse),
    // bulan sebelumnya ada di index + 1
    if (currentIndex < periods.length - 1) {
      onChangePeriod(periods[currentIndex + 1].key);
    }
  };

  // Fungsi untuk maju ke bulan berikutnya
  const handleNext = () => {
    if (currentIndex > 0) {
      onChangePeriod(periods[currentIndex - 1].key);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.arrowBtn,
          currentIndex === periods.length - 1 && styles.disabledBtn,
        ]}
        onPress={handlePrev}
        disabled={currentIndex === periods.length - 1}
      >
        <Ionicons
          name="chevron-back"
          size={20}
          color={
            currentIndex === periods.length - 1 ? colors.border : colors.primary
          }
        />
      </TouchableOpacity>

      <View style={styles.textContainer}>
        <Text style={styles.periodText}>{currentPeriod}</Text>
      </View>

      <TouchableOpacity
        style={[styles.arrowBtn, currentIndex === 0 && styles.disabledBtn]}
        onPress={handleNext}
        disabled={currentIndex === 0}
      >
        <Ionicons
          name="chevron-forward"
          size={20}
          color={currentIndex === 0 ? colors.border : colors.primary}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  arrowBtn: {
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
  },
  disabledBtn: {
    opacity: 0.3,
  },
  textContainer: {
    flex: 1,
    alignItems: "center",
  },
  periodText: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
});
