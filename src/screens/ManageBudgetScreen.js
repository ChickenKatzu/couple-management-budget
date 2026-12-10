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
  const {
    budgets,
    incomes,
    updateBudget,
    deleteBudget,
    updateIncome,
    deleteIncome,
    resetToDefault,
    totalBudget,
    totalIncome,
  } = useBudgets();

  const [tab, setTab] = useState("Pengeluaran");
  const [editing, setEditing] = useState(null); // {type, item, label, budget, source}

  const list = tab === "Pemasukan" ? incomes : budgets;
  const total = tab === "Pemasukan" ? totalIncome : totalBudget;

  const handleDelete = (type, key) => {
    Alert.alert("Hapus Pos", "Yakin hapus pos ini? Transaksi lama tetap ada.", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () =>
          type === "Pemasukan" ? deleteIncome(key) : deleteBudget(key),
      },
    ]);
  };

  const saveEdit = async () => {
    if (!editing) return;
    const { type, item, label, budget, source } = editing;
    if (!label.trim()) return Alert.alert("Nama wajib diisi");
    if (!budget || Number(budget) <= 0)
      return Alert.alert("Anggaran harus > 0");
    const patch = {
      label: label.trim(),
      budget: Number(budget),
      source: source?.trim() || item.source,
    };
    if (type === "Pemasukan") await updateIncome(item.key, patch);
    else await updateBudget(item.key, patch);
    setEditing(null);
  };

  const confirmReset = () => {
    Alert.alert(
      "Reset ke Default",
      "Semua pos akan dikembalikan seperti semula (sesuai Excel). Yakin?",
      [
        { text: "Batal", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetToDefault },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Text style={styles.title}>Kelola Pos</Text>
      <Text style={styles.sub}>
        Tambah, edit, atau hapus pos langsung dari sini.
      </Text>

      <View style={styles.tabRow}>
        {["Pengeluaran", "Pemasukan"].map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTab(t)}
            style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Card>
        <View style={styles.rowBetween}>
          <Text style={styles.totalLabel}>Total Anggaran</Text>
          <Text style={styles.totalValue}>{formatRp(total)}</Text>
        </View>
        <Text style={styles.muted}>{list.length} pos terdaftar</Text>
      </Card>

      {list.map((item) => (
        <Card key={item.key} style={{ paddingVertical: spacing.md }}>
          <View style={styles.rowBetween}>
            <Text style={styles.itemLabel} numberOfLines={1}>
              {item.label}
            </Text>
            <Text style={styles.itemValue}>{formatRp(item.budget)}</Text>
          </View>
          {item.source ? <Text style={styles.muted}>{item.source}</Text> : null}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                setEditing({
                  type: tab,
                  item,
                  label: item.label,
                  budget: String(item.budget),
                  source: item.source || "",
                })
              }
            >
              <Ionicons name="pencil" size={14} color={colors.primary} />
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleDelete(tab, item.key)}
            >
              <Ionicons name="trash" size={14} color={colors.danger} />
              <Text style={[styles.actionText, { color: colors.danger }]}>
                Hapus
              </Text>
            </TouchableOpacity>
          </View>
        </Card>
      ))}

      <TouchableOpacity style={styles.resetBtn} onPress={confirmReset}>
        <Ionicons name="refresh" size={16} color={colors.danger} />
        <Text style={styles.resetText}>Reset ke Default (Excel)</Text>
      </TouchableOpacity>

      <Modal
        visible={!!editing}
        transparent
        animationType="fade"
        onRequestClose={() => setEditing(null)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Edit Pos</Text>
            <Text style={styles.formLabel}>Nama Pos</Text>
            <TextInput
              style={styles.input}
              value={editing?.label || ""}
              onChangeText={(v) => setEditing((e) => ({ ...e, label: v }))}
            />
            <Text style={styles.formLabel}>Anggaran / Bulan (Rp)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={editing?.budget || ""}
              onChangeText={(v) =>
                setEditing((e) => ({ ...e, budget: v.replace(/[^0-9]/g, "") }))
              }
            />
            {editing?.type !== "Pemasukan" && (
              <>
                <Text style={styles.formLabel}>Sumber Dana</Text>
                <TextInput
                  style={styles.input}
                  value={editing?.source || ""}
                  onChangeText={(v) => setEditing((e) => ({ ...e, source: v }))}
                />
              </>
            )}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 20, fontWeight: "800", color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.lg },
  tabRow: { flexDirection: "row", gap: 8, marginBottom: spacing.md },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.sm,
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: { fontSize: 12, fontWeight: "600", color: colors.text },
  tabTextActive: { color: "#fff" },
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
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacing.md,
    marginTop: spacing.lg,
  },
  resetText: { fontSize: 12, fontWeight: "700", color: colors.danger },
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
