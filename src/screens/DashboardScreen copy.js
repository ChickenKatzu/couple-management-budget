// src/screens/DashboardScreen.js
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "../components/Card";
import ProgressBar from "../components/ProgressBar";
import { colors, spacing, radius, formatRp } from "../theme";
import { getPeriodKey, buildPeriods } from "../constants";
import { useBudgets } from "../context/BudgetContext";
import { useSettings } from "../context/SettingsContext";
import { loadTransactions } from "../storage";

export default function DashboardScreen() {
  const { tglGajiIstri } = useSettings();
  const {
    budgets: BUDGETS,
    incomes: INCOME_SOURCES,
    totalBudget: TOTAL_BUDGET,
    totalIncome: TOTAL_INCOME,
  } = useBudgets();

  const [txs, setTxs] = useState([]);

  // Set default filter periode berdasarkan tanggal hari ini
  const [period, setPeriod] = useState(
    getPeriodKey(new Date().toISOString(), tglGajiIstri),
  );
  const periods = buildPeriods();

  useFocusEffect(
    useCallback(() => {
      loadTransactions().then(setTxs);
    }, []),
  );

  // Ambil transaksi khusus untuk bulan yang dipilih
  const filtered = txs.filter((t) => t.period === period);

  const totalIncome = filtered
    .filter((t) => t.type === "Pemasukan")
    .reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = filtered
    .filter((t) => t.type === "Pengeluaran")
    .reduce((s, t) => s + Number(t.amount), 0);
  const totalSaving = filtered
    .filter((t) => t.type === "Tabungan")
    .reduce((s, t) => s + Number(t.amount), 0);

  // --- LOGIKA SALDO BERJALAN (ROLLING BALANCE) ---
  // Hitung total semua pemasukan dan pengeluaran dari masa lalu sampai akhir periode yang dipilih
  const currentPeriodIdx = periods.findIndex((p) => p.key === period);

  const totalSaldoSampaiSekarang = txs
    .filter((t) => {
      const tIdx = periods.findIndex((p) => p.key === t.period);
      // Ambil transaksi yang periodenya sama atau lebih lama dari periode yang dipilih
      return tIdx !== -1 && tIdx <= currentPeriodIdx;
    })
    .reduce((total, t) => {
      if (t.type === "Pemasukan") return total + Number(t.amount);
      if (t.type === "Pengeluaran" || t.type === "Tabungan")
        return total - Number(t.amount);
      return total;
    }, 0);

  const usedByBudget = (key) =>
    filtered
      .filter(
        (t) =>
          (t.type === "Pengeluaran" || t.type === "Tabungan") &&
          t.category === key,
      )
      .reduce((s, t) => s + Number(t.amount), 0);

  const overallPercent =
    TOTAL_BUDGET > 0 ? (totalExpense + totalSaving) / TOTAL_BUDGET : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Text style={styles.label}>Pilih Siklus Bulan</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: spacing.md }}
      >
        {periods.map((p) => (
          <TouchableOpacity
            key={p.key}
            onPress={() => setPeriod(p.key)}
            style={[styles.chip, period === p.key && styles.chipActive]}
          >
            <Text
              style={[
                styles.chipText,
                period === p.key && styles.chipTextActive,
              ]}
            >
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Kartu Sisa Kas (Rolling Balance) */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Total Saldo Kas (s/d {period})</Text>
        <Text style={styles.heroValue}>
          {formatRp(totalSaldoSampaiSekarang)}
        </Text>
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroSubLabel}>Pemasukan Bulan Ini</Text>
            <Text style={[styles.heroSubValue, { color: "#A7F3D0" }]}>
              {formatRp(totalIncome)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroSubLabel}>Pengeluaran Bulan Ini</Text>
            <Text style={[styles.heroSubValue, { color: "#FECACA" }]}>
              {formatRp(totalExpense)}
            </Text>
          </View>
        </View>
      </View>

      <Card>
        <Text style={styles.sectionTitle}>
          Total Pengeluaran & Tabungan Bulan Ini
        </Text>
        <View style={styles.rowBetween}>
          <Text style={styles.itemLabel}>Terpakai</Text>
          <Text style={styles.itemValue}>
            {formatRp(totalExpense + totalSaving)}
          </Text>
        </View>
        <ProgressBar percent={overallPercent} />
        <View style={styles.rowBetween}>
          <Text style={styles.subMuted}>
            Dari total anggaran {formatRp(TOTAL_BUDGET)}
          </Text>
          <Text style={styles.subMuted}>
            {(overallPercent * 100).toFixed(0)}%
          </Text>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Evaluasi Pos Anggaran</Text>
      {BUDGETS.map((b) => {
        const used = usedByBudget(b.key);
        const pct = b.budget > 0 ? used / b.budget : 0;
        let status = "Aman";
        let statusColor = colors.safe;
        if (pct >= 1) {
          status = "OVER BUDGET";
          statusColor = colors.danger;
        } else if (pct >= 0.85) {
          status = "Mendekati Batas";
          statusColor = colors.warning;
        }

        return (
          <Card key={b.key} style={{ paddingVertical: spacing.md }}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemLabel} numberOfLines={1}>
                {b.label}
              </Text>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {status}
              </Text>
            </View>
            <View style={[styles.rowBetween, { marginTop: 4 }]}>
              <Text style={styles.subMuted}>{formatRp(used)} terpakai</Text>
              <Text style={styles.subMuted}>dari {formatRp(b.budget)}</Text>
            </View>
            <ProgressBar percent={pct} />
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    fontWeight: "600",
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, color: colors.text, fontWeight: "600" },
  chipTextActive: { color: "#fff" },
  heroCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  heroLabel: { color: "#CCFBF1", fontSize: 12, fontWeight: "600" },
  heroValue: { color: "#fff", fontSize: 30, fontWeight: "800", marginTop: 4 },
  heroRow: { flexDirection: "row", marginTop: spacing.lg },
  heroSubLabel: { color: "#CCFBF1", fontSize: 10 },
  heroSubValue: { fontSize: 13, fontWeight: "700", marginTop: 2 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemLabel: {
    fontSize: 13,
    color: colors.text,
    fontWeight: "600",
    flex: 1,
    marginRight: spacing.sm,
  },
  itemValue: { fontSize: 12, color: colors.textMuted, fontWeight: "600" },
  statusText: { fontSize: 10, fontWeight: "700" },
  subMuted: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
});
