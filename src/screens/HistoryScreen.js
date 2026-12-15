// src/screens/HistoryScreen.js
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "../components/Card";
import TransactionItem from "../components/TransactionItem";
import { colors, spacing, radius } from "../theme";
import { deleteTransaction } from "../storage";
import { useBudgets } from "../context/BudgetContext";

export default function HistoryScreen() {
  const { transactions } = useBudgets();
  const [filter, setFilter] = useState("Semua");

  const handleDelete = (id) => {
    Alert.alert("Hapus Transaksi", "Yakin ingin menghapus transaksi ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          const success = await deleteTransaction(id);
          if (!success) Alert.alert("Error", "Gagal menghapus data.");
        },
      },
    ]);
  };

  const filteredTxs =
    filter === "Semua"
      ? transactions
      : transactions.filter((t) => t.pic === filter);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Text style={styles.title}>Riwayat Transaksi</Text>

      <View style={styles.filterRow}>
        {["Semua", "Suami", "Istri"].map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredTxs.length === 0 && (
        <Text style={styles.empty}>Belum ada transaksi.</Text>
      )}

      <Card>
        {filteredTxs.map((tx) => (
          <TransactionItem key={tx.id} tx={tx} onDelete={handleDelete} />
        ))}
      </Card>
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
  filterRow: { flexDirection: "row", gap: 8, marginBottom: spacing.lg },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm,
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: { fontSize: 12, fontWeight: "600", color: colors.text },
  filterTextActive: { color: "#fff" },
  empty: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 40,
  },
});
