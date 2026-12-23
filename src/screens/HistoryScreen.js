// src/screens/HistoryScreen.js
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import Card from "../components/Card";
import TransactionItem from "../components/TransactionItem";
import PeriodSelector from "../components/PeriodSelector";
import EyeButton from "../components/EyeButton";
import { colors, spacing, radius } from "../theme";
import { getPeriodKey, buildPeriods } from "../constants";
import { useBudgets } from "../context/BudgetContext";
import { useSettings } from "../context/SettingsContext";

export default function HistoryScreen() {
  const { transactions, deleteTransaction } = useBudgets();
  const { tglGajiIstri } = useSettings();
  const [filterPic, setFilterPic] = useState("Semua");
  const [period, setPeriod] = useState(
    getPeriodKey(new Date().toISOString(), tglGajiIstri),
  );
  const [refreshing, setRefreshing] = useState(false);
  const periods = buildPeriods();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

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

  const filteredTxs = transactions.filter((tx) => {
    const matchPeriod = tx.period === period;
    const matchPic = filterPic === "Semua" || tx.pic === filterPic;
    return matchPeriod && matchPic;
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>Riwayat Transaksi</Text>
        <EyeButton size={22} color={colors.text} />
      </View>

      <Text style={styles.label}>Pilih Siklus Bulan</Text>
      <PeriodSelector
        currentPeriod={period}
        periods={periods}
        onChangePeriod={setPeriod}
      />
      <Text style={styles.label}>Filter PIC</Text>
      <View style={styles.filterRow}>
        {["Semua", "Suami", "Istri"].map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilterPic(f)}
            style={[
              styles.filterBtn,
              filterPic === f && styles.filterBtnActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filterPic === f && styles.filterTextActive,
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredTxs.length === 0 && (
        <Text style={styles.empty}>Belum ada transaksi di periode ini.</Text>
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  title: { fontSize: 20, fontWeight: "800", color: colors.text },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "600",
    marginBottom: spacing.sm,
    marginTop: spacing.md,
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
