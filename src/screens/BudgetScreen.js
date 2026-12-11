// src/screens/BudgetScreen.js
import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "../components/Card";
import ProgressBar from "../components/ProgressBar";
import PeriodSelector from "../components/PeriodSelector";
import { colors, spacing, radius, formatRp } from "../theme";
import { getPeriodKey, buildPeriods } from "../constants";
import { useBudgets } from "../context/BudgetContext";
import { useSettings } from "../context/SettingsContext";
import { loadTransactions } from "../storage";

export default function BudgetScreen() {
  const { budgets: BUDGETS } = useBudgets();
  const { tglGajiIstri } = useSettings();

  const [txs, setTxs] = useState([]);
  const [period, setPeriod] = useState(
    getPeriodKey(new Date().toISOString(), tglGajiIstri),
  );
  const periods = buildPeriods();

  useFocusEffect(
    useCallback(() => {
      loadTransactions().then(setTxs);
    }, []),
  );

  const filtered = txs.filter((t) => t.period === period);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Text style={styles.title}>Pos Anggaran</Text>

      <PeriodSelector
        currentPeriod={period}
        periods={periods}
        onChangePeriod={setPeriod}
      />

      {BUDGETS.map((b) => {
        // 🛠️ PERBAIKAN: Cocokkan transaksi dengan b.id ATAU b.key
        const used = filtered
          .filter(
            (t) =>
              (t.type === "Pengeluaran" || t.type === "Tabungan") &&
              (t.category === b.id || t.category === b.key),
          )
          .reduce((s, t) => s + Number(t.amount), 0);

        const pct = b.budget > 0 ? used / b.budget : 0;
        const sisa = b.budget - used;

        return (
          <Card key={b.id || b.key}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>{b.label}</Text>
              <Text style={styles.pct}>{(pct * 100).toFixed(0)}%</Text>
            </View>
            <Text style={styles.source}>Sumber: {b.source}</Text>
            <ProgressBar percent={pct} />
            <View style={[styles.rowBetween, { marginTop: 6 }]}>
              <Text style={styles.muted}>
                {formatRp(used)} / {formatRp(b.budget)}
              </Text>
              <Text
                style={[
                  styles.muted,
                  { color: sisa < 0 ? colors.danger : colors.textMuted },
                ]}
              >
                Sisa: {formatRp(sisa)}
              </Text>
            </View>
            <Text style={styles.note}>{b.note}</Text>
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    flex: 1,
    marginRight: spacing.sm,
  },
  pct: { fontSize: 13, fontWeight: "800", color: colors.primary },
  source: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: 4,
  },
  muted: { fontSize: 11, color: colors.textMuted, fontWeight: "600" },
  note: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 6,
    fontStyle: "italic",
  },
});
