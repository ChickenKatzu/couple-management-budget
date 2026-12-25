// src/screens/ReportScreen.js
import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { PieChart, BarChart } from "react-native-chart-kit";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";
import { Ionicons } from "@expo/vector-icons";

import Card from "../components/Card";
import PeriodSelector from "../components/PeriodSelector";
import EyeButton from "../components/EyeButton";
import { colors, spacing, radius, formatRpPrivacy } from "../theme";
import { useBudgets } from "../context/BudgetContext";
import { useSettings } from "../context/SettingsContext";
import { usePrivacy } from "../context/PrivacyContext";
import { getPeriodKey, buildPeriods } from "../constants";

const screenWidth = Dimensions.get("window").width;
const CARD_WIDTH = screenWidth - 32;

export default function ReportScreen() {
  const { budgets, transactions, calculateEnvelopeBalance, labelOf } =
    useBudgets();
  const { tglGajiIstri } = useSettings();
  const { isHidden } = usePrivacy();
  const [period, setPeriod] = useState(
    getPeriodKey(new Date().toISOString(), tglGajiIstri),
  );
  const [isExporting, setIsExporting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const periods = buildPeriods();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const periodTxs = transactions.filter((t) => t.period === period);

  // --- DATA 1: Pie Chart (Distribusi Saldo Kantong) ---
  const pieData = useMemo(() => {
    const colorsList = [
      "#0F766E",
      "#DC2626",
      "#2563EB",
      "#F59E0B",
      "#16A34A",
      "#8B5CF6",
      "#EC4899",
      "#14B8A6",
      "#F97316",
      "#6366F1",
    ];
    const items = budgets
      .map((b, idx) => {
        const balance = calculateEnvelopeBalance(b.id);
        if (balance <= 0) return null;
        return {
          name: b.label,
          population: balance,
          color: colorsList[idx % colorsList.length],
          legendFontColor: colors.text,
          legendFontSize: 10,
        };
      })
      .filter((x) => x !== null);

    const total = items.reduce((sum, i) => sum + i.population, 0);
    return items.map((i) => ({
      ...i,
      percentage: total > 0 ? ((i.population / total) * 100).toFixed(0) : 0,
    }));
  }, [budgets, calculateEnvelopeBalance]);

  // --- DATA 2: Bar Chart (Tren Pengeluaran per Bulan) ---
  const monthlyTrend = useMemo(() => {
    const last6 = periods.slice(0, 6).reverse();
    const labels = last6.map((p) => p.key.split(" ")[0]);
    const data = last6.map((p) => {
      const txs = transactions.filter(
        (t) => t.period === p.key && t.type === "Pengeluaran",
      );
      return txs.reduce((sum, t) => sum + Number(t.amount), 0) / 1000000;
    });
    return { labels, datasets: [{ data }] };
  }, [transactions, periods]);

  // --- DATA 3: Top 5 Pengeluaran Terbanyak (per periode) ---
  const topExpenses = useMemo(() => {
    return periodTxs
      .filter((t) => t.type === "Pengeluaran")
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [periodTxs]);

  // --- DATA 4: Perbandingan Pemasukan vs Pengeluaran (per periode) ---
  const incomeVsExpense = useMemo(() => {
    const income = periodTxs
      .filter((t) => t.type === "Pemasukan")
      .reduce((s, t) => s + Number(t.amount), 0);
    const expense = periodTxs
      .filter((t) => t.type === "Pengeluaran")
      .reduce((s, t) => s + Number(t.amount), 0);
    return {
      labels: ["Pemasukan", "Pengeluaran"],
      datasets: [{ data: [income / 1000000, expense / 1000000] }],
    };
  }, [periodTxs]);

  const handleExportExcel = async () => {
    if (periodTxs.length === 0)
      return Alert.alert("Belum ada data untuk di-export di periode ini");
    setIsExporting(true);
    try {
      const dataToExport = periodTxs.map((t) => ({
        Tanggal: t.date,
        Jenis: t.type,
        Dari: t.from ? labelOf(t.from) : "-",
        Ke: t.to ? labelOf(t.to) : "-",
        Nominal: t.amount,
        Keterangan: t.note || "",
        PIC: t.pic || "-",
      }));
      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
      const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
      const file = new File(Paths.cache, `Laporan_${period}.xlsx`);
      file.write(wbout, { encoding: "base64" });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          dialogTitle: "Bagikan Laporan Excel",
        });
      } else {
        Alert.alert("Info", "Fitur berbagi tidak tersedia.");
      }
    } catch (error) {
      Alert.alert("Gagal Export", error.message);
    } finally {
      setIsExporting(false);
    }
  };

  // --- FUNGSI RENDER LEGENDA MANUAL ---
  const renderLegend = () => (
    <View style={styles.legendContainer}>
      {pieData.map((item, index) => (
        <View key={index} style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: item.color }]} />
          <Text style={styles.legendLabel} numberOfLines={1}>
            {item.name} ({item.percentage}%)
          </Text>
        </View>
      ))}
    </View>
  );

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
        <Text style={styles.title}>Laporan & Analitik</Text>
        <EyeButton size={22} color={colors.text} />
      </View>

      <Text style={styles.label}>Pilih Siklus Bulan</Text>
      <PeriodSelector
        currentPeriod={period}
        periods={periods}
        onChangePeriod={setPeriod}
      />

      {/* --- CAROUSEL ANALITIK --- */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + spacing.md}
        decelerationRate="fast"
        onMomentumScrollEnd={(e) => {
          const index = Math.round(
            e.nativeEvent.contentOffset.x / (CARD_WIDTH + spacing.md),
          );
          setActiveSlide(index);
        }}
        contentContainerStyle={{ paddingRight: spacing.lg }}
        style={{ marginBottom: spacing.md }}
      >
        {/* Slide 1: Pie Chart Distribusi Saldo */}
        <View style={{ width: CARD_WIDTH, marginRight: spacing.md }}>
          <Card style={{ paddingHorizontal: spacing.sm }}>
            <Text style={styles.cardTitle}>Distribusi Saldo Kantong</Text>
            {pieData.length > 0 ? (
              <>
                <PieChart
                  data={pieData}
                  width={CARD_WIDTH - spacing.sm * 2}
                  height={200}
                  chartConfig={chartConfig}
                  accessor={"population"}
                  backgroundColor={"transparent"}
                  paddingLeft={String((CARD_WIDTH - spacing.sm * 2) / 4)}
                  center={[0, 0]}
                  absolute
                  hasLegend={false}
                />
                {renderLegend()}
              </>
            ) : (
              <Text style={{ padding: 20 }}>Belum ada saldo di kantong</Text>
            )}
          </Card>
        </View>

        {/* Slide 2: Bar Chart Tren Pengeluaran */}
        <View style={{ width: CARD_WIDTH, marginRight: spacing.md }}>
          <Card style={{ alignItems: "center", paddingHorizontal: 0 }}>
            <Text style={styles.cardTitle}>Tren Pengeluaran (6 Bulan)</Text>
            <BarChart
              data={monthlyTrend}
              width={screenWidth - 60}
              height={220}
              yAxisLabel="Rp "
              yAxisSuffix="Jt"
              chartConfig={chartConfig}
              verticalLabelRotation={30}
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
          </Card>
        </View>

        {/* Slide 3: Top 5 Pengeluaran */}
        <View style={{ width: CARD_WIDTH, marginRight: spacing.md }}>
          <Card style={{ paddingHorizontal: spacing.md }}>
            <Text style={styles.cardTitle}>Top 5 Pengeluaran ({period})</Text>
            {topExpenses.length === 0 && (
              <Text style={styles.sub}>Belum ada pengeluaran.</Text>
            )}
            {topExpenses.map((tx, index) => (
              <View key={tx.id} style={styles.rowBetween}>
                <Text style={styles.topIndex}>#{index + 1}</Text>
                <Text style={styles.topLabel} numberOfLines={1}>
                  {tx.note || (tx.from ? labelOf(tx.from) : "-")}
                </Text>
                <Text style={styles.topAmount}>
                  {formatRpPrivacy(tx.amount, isHidden)}
                </Text>
              </View>
            ))}
          </Card>
        </View>

        {/* Slide 4: Pemasukan vs Pengeluaran */}
        <View style={{ width: CARD_WIDTH, marginRight: spacing.md }}>
          <Card style={{ alignItems: "center", paddingHorizontal: 0 }}>
            <Text style={styles.cardTitle}>
              Pemasukan vs Pengeluaran ({period})
            </Text>
            <BarChart
              data={incomeVsExpense}
              width={screenWidth - 60}
              height={220}
              yAxisLabel="Rp "
              yAxisSuffix="Jt"
              chartConfig={chartConfig}
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
          </Card>
        </View>
      </ScrollView>

      {/* Indikator Slide */}
      <View style={styles.dotsRow}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={[styles.dot, activeSlide === i && styles.dotActive]}
          />
        ))}
      </View>

      {/* --- RIWAYAT TRANSAKSI --- */}
      <Text style={styles.sectionTitle}>Riwayat Transaksi ({period})</Text>
      {periodTxs.length === 0 && (
        <Text style={styles.sub}>Belum ada transaksi di periode ini.</Text>
      )}
      {periodTxs.slice(0, 20).map((tx) => (
        <Card key={tx.id} style={styles.txCard}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.txType}>{tx.type}</Text>
              <Text style={styles.txNote}>
                {tx.from ? labelOf(tx.from) : "-"} →{" "}
                {tx.to ? labelOf(tx.to) : "-"}
              </Text>
              <Text style={styles.txNote}>
                {tx.date} · {tx.pic}
              </Text>
            </View>
            <Text
              style={[
                styles.txAmount,
                {
                  color:
                    tx.type === "Pemasukan" ? colors.income : colors.danger,
                },
              ]}
            >
              {formatRpPrivacy(tx.amount, isHidden)}
            </Text>
          </View>
        </Card>
      ))}

      <TouchableOpacity
        style={styles.exportBtn}
        onPress={handleExportExcel}
        disabled={isExporting}
      >
        {isExporting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="download-outline" size={20} color="#fff" />
            <Text style={styles.exportText}>
              Export Data ({period}) ke Excel
            </Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const chartConfig = {
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  color: (opacity = 1) => `rgba(15, 118, 110, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
  strokeWidth: 2,
  barPercentage: 0.6,
};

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
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sub: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 20,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topIndex: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.primary,
    width: 30,
  },
  topLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    marginRight: spacing.sm,
  },
  topAmount: { fontSize: 13, fontWeight: "800", color: colors.danger },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
    marginHorizontal: 4,
  },
  dotActive: { backgroundColor: colors.primary, width: 16 },
  txCard: { paddingVertical: spacing.md },
  txType: { fontSize: 13, fontWeight: "700", color: colors.primary },
  txNote: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: "800" },
  exportBtn: {
    marginTop: spacing.xl,
    backgroundColor: colors.income,
    paddingVertical: 16,
    borderRadius: radius.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  exportText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  // --- LEGENDA MANUAL ---
  legendContainer: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendLabel: {
    fontSize: 11,
    color: colors.text,
    flex: 1,
  },
});
