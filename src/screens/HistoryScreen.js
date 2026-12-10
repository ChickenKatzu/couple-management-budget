// src/screens/HistoryScreen.js
import React, { useCallback, useState } from "react";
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
import { loadTransactions, deleteTransaction } from "../storage";

export default function HistoryScreen() {
  const [txs, setTxs] = useState([]);
  const [filter, setFilter] = useState("Semua"); // Semua | Suami | Istri

  // Fungsi untuk mengambil data terbaru dari Firebase
  const refresh = useCallback(() => {
    loadTransactions().then(setTxs);
  }, []);

  useFocusEffect(refresh);

  const handleDelete = (id) => {
    Alert.alert(
      "Hapus Transaksi",
      "Yakin ingin menghapus transaksi ini dari Cloud?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            // Panggil fungsi hapus ke Firebase
            const success = await deleteTransaction(id);

            if (success) {
              // Jika berhasil, ambil ulang data dari Firebase agar list terupdate
              refresh();
            } else {
              Alert.alert("Error", "Gagal menghapus data dari server.");
            }
          },
        },
      ],
    );
  };

  // Filter berdasarkan PIC (Suami/Istri)
  const filteredTxs =
    filter === "Semua" ? txs : txs.filter((t) => t.pic === filter);

  // Kelompokkan data berdasarkan Periode Siklus
  const grouped = {};
  // Pastikan filteredTxs adalah array sebelum melakukan forEach
  if (Array.isArray(filteredTxs)) {
    filteredTxs.forEach((t) => {
      if (!grouped[t.period]) grouped[t.period] = [];
      grouped[t.period].push(t);
    });
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Text style={styles.title}>Riwayat Transaksi</Text>

      {/* Filter per orang */}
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

      {Object.keys(grouped).length === 0 && (
        <Text style={styles.empty}>Belum ada transaksi yang tercatat.</Text>
      )}

      {Object.keys(grouped).map((p) => (
        <Card key={p}>
          <Text style={styles.period}>{p}</Text>
          {grouped[p].map((tx) => (
            <TransactionItem key={tx.id} tx={tx} onDelete={handleDelete} />
          ))}
        </Card>
      ))}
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
  period: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  empty: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 40,
  },
});
