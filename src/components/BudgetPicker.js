// src/components/BudgetPicker.js
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius, formatRp } from "../theme";
import { useBudgets } from "../context/BudgetContext";

export default function BudgetPicker({ type, value, onChange }) {
  const { budgets, incomes, addBudget, addIncome } = useBudgets();
  const [open, setOpen] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newBudget, setNewBudget] = useState("");
  const [newSource, setNewSource] = useState("");

  const options = type === "Pemasukan" ? incomes : budgets;

  // Cari data terpilih (mendukung ID dari Firebase maupun key lama)
  const selected = options.find((o) => (o.id || o.key) === value);

  const handleAdd = async () => {
    if (!newLabel.trim()) return Alert.alert("Nama pos wajib diisi");
    if (!newBudget || Number(newBudget) <= 0)
      return Alert.alert("Anggaran harus > 0");

    const payload = {
      label: newLabel.trim(),
      budget: Number(newBudget),
      source: type === "Pemasukan" ? "Manual" : newSource.trim() || "Manual",
      note: "Dibuat dari aplikasi",
    };

    if (type === "Pemasukan") await addIncome(payload);
    else await addBudget(payload);

    setNewLabel("");
    setNewBudget("");
    setNewSource("");
    setShowAdd(false);
    Alert.alert("Berhasil", "Pos baru ditambahkan");
  };

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setOpen(true)}>
        <Text style={selected ? styles.triggerText : styles.placeholder}>
          {selected ? selected.label : "Pilih pos anggaran..."}
        </Text>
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
              <Text style={styles.sheetTitle}>Pilih Pos</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            {!showAdd ? (
              <>
                <ScrollView style={{ maxHeight: 360 }}>
                  {options.length === 0 && (
                    <Text style={styles.empty}>
                      Belum ada pos. Tambah dulu yuk.
                    </Text>
                  )}
                  {options.map((o) => {
                    // Ambil ID unik (dari Firebase atau key lama)
                    const optionKey = o.id || o.key;
                    const isSelected = value === optionKey;

                    return (
                      <TouchableOpacity
                        key={optionKey} // <--- PERBAIKAN UTAMA DI SINI
                        style={[
                          styles.option,
                          isSelected && styles.optionActive,
                        ]}
                        onPress={() => {
                          onChange(o);
                          setOpen(false);
                        }}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={styles.optionLabel}>{o.label}</Text>
                          <Text style={styles.optionSub}>
                            {formatRp(o.budget)}{" "}
                            {o.source ? `· ${o.source}` : ""}
                          </Text>
                        </View>
                        {isSelected && (
                          <Ionicons
                            name="checkmark-circle"
                            size={20}
                            color={colors.primary}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => setShowAdd(true)}
                >
                  <Ionicons
                    name="add-circle-outline"
                    size={20}
                    color={colors.primary}
                  />
                  <Text style={styles.addBtnText}>Tambah pos baru</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View>
                <Text style={styles.formLabel}>Nama Pos</Text>
                <TextInput
                  style={styles.input}
                  value={newLabel}
                  onChangeText={setNewLabel}
                  placeholder="mis. Cicilan motor"
                />
                <Text style={styles.formLabel}>Anggaran / Bulan (Rp)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={newBudget}
                  onChangeText={(v) => setNewBudget(v.replace(/[^0-9]/g, ""))}
                  placeholder="0"
                />
                {type !== "Pemasukan" && (
                  <>
                    <Text style={styles.formLabel}>Sumber Dana (opsional)</Text>
                    <TextInput
                      style={styles.input}
                      value={newSource}
                      onChangeText={setNewSource}
                      placeholder="mis. Gaji Suami (Tgl 5)"
                    />
                  </>
                )}
                <View style={styles.formRow}>
                  <TouchableOpacity
                    style={[styles.formBtn, styles.formBtnGhost]}
                    onPress={() => setShowAdd(false)}
                  >
                    <Text style={styles.formBtnGhostText}>Batal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.formBtn} onPress={handleAdd}>
                    <Text style={styles.formBtnText}>Simpan</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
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
  triggerText: { fontSize: 14, color: colors.text, fontWeight: "600" },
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
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addBtnText: { fontSize: 13, fontWeight: "700", color: colors.primary },
  formLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "600",
    marginTop: spacing.md,
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 14,
    color: colors.text,
  },
  formRow: { flexDirection: "row", gap: 8, marginTop: spacing.lg },
  formBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: "center",
  },
  formBtnText: { color: "#fff", fontWeight: "700" },
  formBtnGhost: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  formBtnGhostText: { color: colors.text, fontWeight: "700" },
});
