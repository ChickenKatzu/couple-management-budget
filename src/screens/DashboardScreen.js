// src/screens/DashboardScreen.js
import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Card from "../components/Card";
import ProgressBar from "../components/ProgressBar";
import PeriodSelector from "../components/PeriodSelector";
import { colors, spacing, radius, formatRp } from "../theme";
import { getPeriodKey, buildPeriods } from "../constants";
import { useBudgets } from "../context/BudgetContext";
import { useSettings } from "../context/SettingsContext";

export default function DashboardScreen({ navigation }) {
  const { tglGajiIstri } = useSettings();
  const {
    budgets,
    incomes,
    transactions,
    mainCash,
    totalEnvelopeBalance,
    calculateEnvelopeBalance,
  } = useBudgets();

  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState(
    getPeriodKey(new Date().toISOString(), tglGajiIstri),
  );
  const periods = buildPeriods();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const totalWealth = mainCash + totalEnvelopeBalance;

  // Rekap pemasukan per sumber (PIC)
  const incomeByPic = useMemo(() => {
    const filtered = transactions.filter(
      (t) => t.period === period && t.type === "Pemasukan",
    );
    return filtered.reduce((acc, t) => {
      acc[t.pic] = (acc[t.pic] || 0) + Number(t.amount);
      return acc;
    }, {});
  }, [transactions, period]);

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
      <Text style={styles.label}>Pilih Siklus Bulan</Text>
      <PeriodSelector
        currentPeriod={period}
        periods={periods}
        onChangePeriod={setPeriod}
      />

      {/* KARTU TOTAL KEKAYAAN */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Total Kekayaan (Kas + Kantong)</Text>
        <Text style={styles.heroValue}>{formatRp(totalWealth)}</Text>
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroSubLabel}>Kas Utama</Text>
            <Text style={[styles.heroSubValue, { color: "#A7F3D0" }]}>
              {formatRp(mainCash)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroSubLabel}>Total di Kantong</Text>
            <Text style={[styles.heroSubValue, { color: "#BFDBFE" }]}>
              {formatRp(totalEnvelopeBalance)}
            </Text>
          </View>
        </View>
      </View>

      {/* REKAP PEMASUKAN PER SUMBER */}
      <Card>
        <Text style={styles.sectionTitle}>Rekap Pemasukan ({period})</Text>
        {Object.keys(incomeByPic).length === 0 && (
          <Text style={styles.subMuted}>
            Belum ada pemasukan di periode ini.
          </Text>
        )}
        {Object.keys(incomeByPic).map((pic) => (
          <View key={pic} style={styles.rowBetween}>
            <Text style={styles.itemLabel}>
              {pic === "Suami" ? "👨 Suami" : "👩 Istri"}
            </Text>
            <Text style={styles.itemValue}>{formatRp(incomeByPic[pic])}</Text>
          </View>
        ))}
      </Card>

      {/* DAFTAR KANTONG */}
      <Text style={styles.sectionTitle}>
        Daftar Kantong (Klik untuk Detail)
      </Text>
      {budgets.map((b) => {
        const balance = calculateEnvelopeBalance(b.id);
        const target = Number(b.target || 0);
        const pct = target > 0 ? balance / target : 0;
        return (
          <TouchableOpacity
            key={b.id}
            activeOpacity={0.7}
            onPress={() =>
              navigation.navigate("PosDetail", {
                posKey: b.id,
                posLabel: b.label,
                period,
              })
            }
          >
            <Card style={{ paddingVertical: spacing.md }}>
              <View style={styles.rowBetween}>
                <Text style={styles.itemLabel} numberOfLines={1}>
                  {b.label}
                </Text>
                <Text
                  style={[
                    styles.itemValue,
                    { color: balance < 0 ? colors.danger : colors.primary },
                  ]}
                >
                  {formatRp(balance)}
                </Text>
              </View>
              <View style={[styles.rowBetween, { marginTop: 4 }]}>
                <Text style={styles.subMuted}>
                  Target Bulanan: {formatRp(target)}
                </Text>
                <Text style={styles.subMuted}>
                  {(pct * 100).toFixed(0)}% terisi
                </Text>
              </View>
              <ProgressBar percent={pct} />
            </Card>
          </TouchableOpacity>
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
    marginTop: spacing.md,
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
  itemValue: { fontSize: 14, fontWeight: "800" },
  subMuted: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
});
