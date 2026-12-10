import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, StyleSheet, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "../components/Card";
import TransactionItem from "../components/TransactionItem";
import { colors, spacing } from "../theme";
import { loadTransactions, deleteTransaction } from "../storage";

export default function HistoryScreen() {
  const [txs, setTxs] = useState([]);

  const refresh = useCallback(() => {
    loadTransactions().then(setTxs);
  }, []);
  useFocusEffect(refresh);

  const handleDelete = (id) => {
    Alert.alert("Hapus Transaksi", "Yakin ingin menghapus?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          const updated = await deleteTransaction(id);
          setTxs(updated);
        },
      },
    ]);
  };

  const grouped = {};
  txs.forEach((t) => {
    if (!grouped[t.period]) grouped[t.period] = [];
    grouped[t.period].push(t);
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Text style={styles.title}>Riwayat Transaksi</Text>
      {Object.keys(grouped).length === 0 && (
        <Text style={styles.empty}>
          Belum ada transaksi. Tambahkan lewat tab ➕.
        </Text>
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
    marginBottom: spacing.lg,
  },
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
