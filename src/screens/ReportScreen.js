// src/screens/ReportScreen.js
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { PieChart, BarChart } from "react-native-chart-kit";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";
import { Ionicons } from "@expo/vector-icons";

import Card from "../components/Card";
import { colors, spacing, radius, formatRp } from "../theme";
import { useBudgets } from "../context/BudgetContext";
import { loadTransactions } from "../storage";

const screenWidth = Dimensions.get("window").width;

export default function ReportScreen({ navigation }) {
  const { budgets } = useBudgets();
  const [txs, setTxs] = useState([]);
  const [chartType, setChartType] = useState("pie");

  useFocusEffect(
    useCallback(() => {
      loadTransactions().then(setTxs);
    }, []),
  );

  // 1. Olah Data Pengeluaran per Pos (Untuk Pie Chart & Top 5)
  const expensesByCategory = txs
    .filter((t) => t.type === "Pengeluaran")
    .reduce((acc, t) => {
      // CARI LABEL BERDASARKAN ID ATAU KEY
      const budgetData = budgets.find(
        (b) => b.id === t.category || b.key === t.category,
      );
      const label = budgetData ? budgetData.label : "Lainnya";

      acc[label] = (acc[label] || 0) + Number(t.amount);
      return acc;
    }, {});

  const sortedExpenses = Object.keys(expensesByCategory)
    .map((key) => ({ label: key, total: expensesByCategory[key] }))
    .sort((a, b) => b.total - a.total);

  const pieData = sortedExpenses.slice(0, 5).map((item, index) => {
    const colorsList = ["#0F766E", "#DC2626", "#2563EB", "#F59E0B", "#16A34A"];
    return {
      name:
        item.label.length > 12
          ? item.label.substring(0, 12) + "..."
          : item.label,
      population: item.total,
      color: colorsList[index % colorsList.length],
      legendFontColor: colors.text,
      legendFontSize: 11,
    };
  });

  // 2. Olah Data untuk Bar Chart Tren
  const recentTxs = txs.slice(0, 6).reverse();
  const barData = {
    labels: recentTxs.map((t) => t.date.slice(5, 10)),
    datasets: [
      {
        data: recentTxs.map((t) => t.amount / 1000000),
        color: (opacity = 1) => `rgba(15, 118, 110, ${opacity})`,
      },
    ],
  };

  // 3. Fungsi Export Excel (Pastikan juga menggunakan Label yang benar)
  const handleExportExcel = async () => {
    try {
      if (txs.length === 0)
        return Alert.alert("Belum ada data untuk di-export");

      const dataToExport = txs.map((t) => {
        // Cari label kategori yang benar
        const budgetData = budgets.find(
          (b) => b.id === t.category || b.key === t.category,
        );

        return {
          Tanggal: t.date,
          Siklus: t.period,
          PIC: t.pic,
          Jenis: t.type,
          Pos: budgetData ? budgetData.label : "Lainnya", // <-- PERBAIKAN DISINI
          Nominal: t.amount,
          Keterangan: t.note,
        };
      });

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
      const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
      const uri = FileSystem.cacheDirectory + "Laporan_Keuangan.xlsx";
      await FileSystem.writeAsStringAsync(uri, wbout, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await Sharing.shareAsync(uri, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Export Laporan",
      });
    } catch (error) {
      Alert.alert("Error", "Gagal export: " + error.message);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Text style={styles.title}>Laporan & Analitik</Text>

      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, chartType === "pie" && styles.toggleActive]}
          onPress={() => setChartType("pie")}
        >
          <Text
            style={[styles.toggleText, chartType === "pie" && styles.textWhite]}
          >
            Pie (Top Pengeluaran)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, chartType === "bar" && styles.toggleActive]}
          onPress={() => setChartType("bar")}
        >
          <Text
            style={[styles.toggleText, chartType === "bar" && styles.textWhite]}
          >
            Bar (Tren)
          </Text>
        </TouchableOpacity>
      </View>

      <Card style={{ alignItems: "center", paddingHorizontal: 0 }}>
        {chartType === "pie" ? (
          pieData.length > 0 ? (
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
            <Text style={{ padding: 20 }}>Belum ada data pengeluaran</Text>
          )
        ) : (
          <BarChart
            data={barData}
            width={screenWidth - 40}
            height={220}
            yAxisLabel="Rp "
            yAxisSuffix="Jt"
            chartConfig={chartConfig}
            verticalLabelRotation={30}
            style={{ marginVertical: 8, borderRadius: 16 }}
          />
        )}
      </Card>

      <Text style={styles.sectionTitle}>Peringkat 5 Pengeluaran Terbanyak</Text>
      {sortedExpenses.slice(0, 5).map((item, index) => (
        <Card
          key={item.label}
          style={{ paddingVertical: spacing.md, marginBottom: spacing.sm }}
        >
          <View style={styles.rowBetween}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                flex: 1,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "900",
                  color: colors.primary,
                }}
              >
                #{index + 1}
              </Text>
              <Text
                style={{ fontSize: 14, fontWeight: "700", color: colors.text }}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            </View>
            <Text
              style={{ fontSize: 13, fontWeight: "800", color: colors.danger }}
            >
              {formatRp(item.total)}
            </Text>
          </View>
        </Card>
      ))}

      <TouchableOpacity style={styles.exportBtn} onPress={handleExportExcel}>
        <Ionicons name="download-outline" size={20} color="#fff" />
        <Text style={styles.exportText}>Export Semua Data ke Excel</Text>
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
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  toggleRow: { flexDirection: "row", gap: 10, marginBottom: spacing.md },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  toggleText: { fontSize: 13, fontWeight: "700", color: colors.textMuted },
  textWhite: { color: "#fff" },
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
