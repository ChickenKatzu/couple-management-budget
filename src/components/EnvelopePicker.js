// src/components/EnvelopePicker.js
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius, formatRp } from "../theme";
import { useBudgets } from "../context/BudgetContext";

export default function EnvelopePicker({
  value,
  onChange,
  label = "Pilih Kantong",
  allowMainCash = false,
  excludeId = null,
}) {
  const { budgets, mainCash, calculateEnvelopeBalance } = useBudgets();
  const [open, setOpen] = useState(false);

  // Daftar opsi: semua kantong + (opsional) Kas Utama
  const options = [
    ...(allowMainCash
      ? [{ id: "main_cash", label: "Kas Utama", isMain: true }]
      : []),
    ...budgets.map((b) => ({ id: b.id, label: b.label, ...b })),
  ].filter((o) => o.id !== excludeId); // filter jika sedang transfer (tidak boleh ke diri sendiri)

  const selected = options.find((o) => o.id === value);
  const balanceOf = (id) =>
    id === "main_cash" ? mainCash : calculateEnvelopeBalance(id);

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setOpen(true)}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{label}</Text>
          <Text style={selected ? styles.selectedText : styles.placeholder}>
            {selected ? selected.label : "Pilih..."}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{label}</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 420 }}>
              {options.length === 0 && (
                <Text style={styles.empty}>Belum ada kantong.</Text>
              )}
              {options.map((o) => (
                <TouchableOpacity
                  key={o.id}
                  style={[styles.option, value === o.id && styles.optionActive]}
                  onPress={() => {
                    onChange(o.id);
                    setOpen(false);
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionLabel}>{o.label}</Text>
                    <Text style={styles.optionSub}>
                      Saldo: {formatRp(balanceOf(o.id))}
                    </Text>
                  </View>
                  {value === o.id && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.primary}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: "600",
    marginBottom: 2,
  },
  selectedText: { fontSize: 14, color: colors.text, fontWeight: "600" },
  placeholder: { fontSize: 14, color: colors.textMuted },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: "85%",
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  sheetTitle: { fontSize: 16, fontWeight: "800", color: colors.text },
  option: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
  },
  optionActive: { borderColor: colors.primary, backgroundColor: "#F0FDFA" },
  optionLabel: { fontSize: 14, fontWeight: "600", color: colors.text },
  optionSub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  empty: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: "center",
    padding: spacing.lg,
  },
});
