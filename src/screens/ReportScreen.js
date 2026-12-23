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
import { PieChart } from "react-native-chart-kit";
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
  const periods = buildPeriods();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const periodTxs = transactions.filter((t) => t.period === period);

  const pieData = useMemo(() => {
    const colorsList = [
      "#0F766E",
      "#DC2626",
      "#2563EB",
      "#F59E0B",
      "#16A34A",
      "#8B5CF6",
      "#EC4899",
    ];
    return budgets
      .map((b, idx) => {
        const balance = calculateEnvelopeBalance(b.id);
        if (balance <= 0) return null;
        return {
          name:
            b.label.length > 12 ? b.label.substring(0, 12) + "..." : b.label,
          population: balance,
          color: colorsList[idx % colorsList.length],
          legendFontColor: colors.text,
          legendFontSize: 11,
        };
      })
      .filter((x) => x !== null);
  }, [budgets, calculateEnvelopeBalance]);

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

      <Card style={{ alignItems: "center", paddingHorizontal: 0 }}>
        {pieData.length > 0 ? (
          <PieChart
            data={pieData}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            center={[10, 0]}
            absolute
          />
        ) : (
          <Text style={{ padding: 20 }}>Belum ada saldo di kantong</Text>
        )}
      </Card>

      <Text style={styles.sectionTitle}>Riwayat Transaksi ({period})</Text>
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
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
});
