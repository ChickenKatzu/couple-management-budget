// src/screens/DashboardScreen.js
import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Card from "../components/Card";
import ProgressBar from "../components/ProgressBar";
import PeriodSelector from "../components/PeriodSelector";
import EyeButton from "../components/EyeButton";
import { colors, spacing, radius, formatRp, formatRpPrivacy } from "../theme";
import { getPeriodKey, buildPeriods } from "../constants";
import { useBudgets } from "../context/BudgetContext";
import { useSettings } from "../context/SettingsContext";
import { usePrivacy } from "../context/PrivacyContext";
import { useLoans } from "../context/LoanContext";

export default function DashboardScreen({ navigation }) {
  const { tglGajiIstri } = useSettings();
  const { isHidden } = usePrivacy();
  const {
    budgets,
    incomes,
    transactions,
    mainCash,
    totalEnvelopeBalance,
    calculateEnvelopeBalance,
  } = useBudgets();

  // Loans
  const { loans } = useLoans();
  const totalCicilanBulanIni = loans.reduce((sum, loan) => {
    const currentPhase = loan.phases.find(
      (p) =>
        loan.paidMonths + 1 >= p.startMonth &&
        loan.paidMonths + 1 <= p.endMonth,
    );
    return sum + (currentPhase ? currentPhase.monthlyAmount : 0);
  }, 0);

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

      <View style={styles.heroCard}>
        <View style={styles.heroHeader}>
          <Text style={styles.heroLabel}>Total Kekayaan (Kas + Kantong)</Text>
          <EyeButton size={22} color="#fff" />
        </View>
        <Text style={styles.heroValue}>
          {formatRpPrivacy(totalWealth, isHidden)}
        </Text>
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroSubLabel}>Kas Utama</Text>
            <Text style={[styles.heroSubValue, { color: "#A7F3D0" }]}>
              {formatRpPrivacy(mainCash, isHidden)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroSubLabel}>Total di Kantong</Text>
            <Text style={[styles.heroSubValue, { color: "#BFDBFE" }]}>
              {formatRpPrivacy(totalEnvelopeBalance, isHidden)}
            </Text>
          </View>
        </View>
      </View>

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
            <Text style={styles.itemValue}>
              {formatRpPrivacy(incomeByPic[pic], isHidden)}
            </Text>
          </View>
        ))}
        <Text style={styles.sectionTitle}>Cicilan Bulan Ini</Text>
        <Text style={{ fontSize: 18, fontWeight: "800", color: colors.danger }}>
          {formatRpPrivacy(totalCicilanBulanIni, isHidden)}
        </Text>
      </Card>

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
                  {formatRpPrivacy(balance, isHidden)}
                </Text>
              </View>
              <View style={[styles.rowBetween, { marginTop: 4 }]}>
                <Text style={styles.subMuted}>
                  Target Bulanan: {formatRpPrivacy(target, isHidden)}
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
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
