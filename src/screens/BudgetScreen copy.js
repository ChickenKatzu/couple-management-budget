// src/screens/BudgetScreen.js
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
import { getPeriodKey, buildPeriods } from "../constants"; // UBAH IMPORT
import { useBudgets } from "../context/BudgetContext";
import { useSettings } from "../context/SettingsContext"; // TAMBAH IMPORT
import { loadTransactions } from "../storage";

export default function BudgetScreen() {
  const { budgets: BUDGETS } = useBudgets();
  const { tglGajiIstri } = useSettings(); // Ambil settingan tanggal gaji

  const [txs, setTxs] = useState([]);

  // Gunakan filter periode dinamis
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

      {/* Tambahkan Filter Bulan (dinamis) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: spacing.md, marginTop: spacing.sm }}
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

      {BUDGETS.map((b) => {
        const used = filtered
          .filter(
            (t) =>
              (t.type === "Pengeluaran" || t.type === "Tabungan") &&
              t.category === b.key,
          )
          .reduce((s, t) => s + Number(t.amount), 0);
        const pct = b.budget > 0 ? used / b.budget : 0;
        const sisa = b.budget - used;

        return (
          <Card key={b.key}>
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
  title: { fontSize: 20, fontWeight: "800", color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.lg },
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

  // Style untuk chip filter bulan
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
});
