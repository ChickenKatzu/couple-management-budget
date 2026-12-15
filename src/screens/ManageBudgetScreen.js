// src/screens/ManageBudgetScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Card from "../components/Card";
import { colors, spacing, radius, formatRp } from "../theme";
import { useBudgets } from "../context/BudgetContext";

export default function ManageBudgetScreen() {
  const { budgets, addBudget, updateBudget, deleteBudget, totalTarget } =
    useBudgets();
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newTarget, setNewTarget] = useState("");

  const handleDelete = (item) => {
    Alert.alert("Hapus Kantong", "Yakin hapus kantong ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => deleteBudget(item.id),
      },
    ]);
  };

  const saveEdit = async () => {
    if (!editing) return;
    const { item, label, target } = editing;
    if (!label.trim()) return Alert.alert("Nama wajib diisi");
    if (!target || Number(target) <= 0) return Alert.alert("Target harus > 0");
    await updateBudget(item.id, {
      label: label.trim(),
      target: Number(target),
    });
    setEditing(null);
  };

  const handleAddNew = async () => {
    if (!newLabel.trim()) return Alert.alert("Nama wajib diisi");
    if (!newTarget || Number(newTarget) <= 0)
      return Alert.alert("Target harus > 0");
    await addBudget({
      label: newLabel.trim(),
      target: Number(newTarget),
      source: "Manual",
    });
    setNewLabel("");
    setNewTarget("");
    setAdding(false);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}
    >
      <Text style={styles.title}>Kelola Kantong</Text>
      <Card>
        <View style={styles.rowBetween}>
          <Text style={styles.totalLabel}>Total Target</Text>
          <Text style={styles.totalValue}>{formatRp(totalTarget)}</Text>
        </View>
        <Text style={styles.muted}>{budgets.length} kantong terdaftar</Text>
      </Card>

      {budgets.map((item) => (
        <Card key={item.id} style={{ paddingVertical: spacing.md }}>
          <View style={styles.rowBetween}>
            <Text style={styles.itemLabel} numberOfLines={1}>
              {item.label}
            </Text>
            <Text style={styles.itemValue}>{formatRp(item.target)}</Text>
          </View>
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                setEditing({
                  item,
                  label: item.label,
                  target: String(item.target),
                })
              }
            >
              <Ionicons name="pencil" size={14} color={colors.primary} />
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash" size={14} color={colors.danger} />
              <Text style={[styles.actionText, { color: colors.danger }]}>
                Hapus
              </Text>
            </TouchableOpacity>
          </View>
        </Card>
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={() => setAdding(true)}>
        <Ionicons name="add-circle" size={20} color="#fff" />
        <Text style={styles.addBtnText}>Tambah Kantong Baru</Text>
      </TouchableOpacity>

      {/* MODAL EDIT */}
      <Modal
        visible={!!editing}
        transparent
        animationType="fade"
        onRequestClose={() => setEditing(null)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Edit Kantong</Text>
            <Text style={styles.formLabel}>Nama Kantong</Text>
            <TextInput
              style={styles.input}
              value={editing?.label || ""}
              onChangeText={(v) => setEditing((e) => ({ ...e, label: v }))}
            />
            <Text style={styles.formLabel}>Target Bulanan (Rp)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={editing?.target || ""}
              onChangeText={(v) =>
                setEditing((e) => ({ ...e, target: v.replace(/[^0-9]/g, "") }))
              }
            />
            <View style={styles.formRow}>
              <TouchableOpacity
                style={[styles.formBtn, styles.formBtnGhost]}
                onPress={() => setEditing(null)}
              >
                <Text style={styles.formBtnGhostText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.formBtn} onPress={saveEdit}>
                <Text style={styles.formBtnText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL TAMBAH BARU */}
      <Modal
        visible={adding}
        transparent
        animationType="fade"
        onRequestClose={() => setAdding(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Tambah Kantong Baru</Text>
            <Text style={styles.formLabel}>Nama Kantong</Text>
            <TextInput
              style={styles.input}
              value={newLabel}
              onChangeText={setNewLabel}
              placeholder="mis. Cicilan Motor"
            />
            <Text style={styles.formLabel}>Target Bulanan (Rp)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={newTarget}
              onChangeText={(v) => setNewTarget(v.replace(/[^0-9]/g, ""))}
              placeholder="0"
            />
            <View style={styles.formRow}>
              <TouchableOpacity
                style={[styles.formBtn, styles.formBtnGhost]}
                onPress={() => setAdding(false)}
              >
                <Text style={styles.formBtnGhostText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.formBtn} onPress={handleAddNew}>
                <Text style={styles.formBtnText}>Tambah</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.md,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontSize: 13, fontWeight: "700", color: colors.text },
  totalValue: { fontSize: 14, fontWeight: "800", color: colors.primary },
  muted: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  itemLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    flex: 1,
    marginRight: spacing.sm,
  },
  itemValue: { fontSize: 13, fontWeight: "700", color: colors.primary },
  actionRow: { flexDirection: "row", gap: 8, marginTop: spacing.sm },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionText: { fontSize: 11, fontWeight: "700", color: colors.primary },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
  },
  addBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  sheet: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.sm,
  },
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
