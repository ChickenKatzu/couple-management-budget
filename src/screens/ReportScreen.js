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

export default function ReportScreen() {
  const { budgets } = useBudgets();
  const [txs, setTxs] = useState([]);
  const [chartType, setChartType] = useState("pie"); // 'pie' atau 'bar'

  useFocusEffect(
    useCallback(() => {
      loadTransactions().then(setTxs);
    }, []),
  );

  // 1. Olah Data untuk Pie Chart (Total Pengeluaran per Pos)
  const expensesByCategory = txs
    .filter((t) => t.type === "Pengeluaran")
    .reduce((acc, t) => {
      const label =
        budgets.find((b) => b.key === t.category)?.label || t.category;
      acc[label] = (acc[label] || 0) + Number(t.amount);
      return acc;
    }, {});

  const pieData = Object.keys(expensesByCategory)
    .map((key, index) => {
      const colorsList = [
        "#0F766E",
        "#DC2626",
        "#2563EB",
        "#F59E0B",
        "#16A34A",
        "#8B5CF6",
      ];
      return {
        name: key.length > 12 ? key.substring(0, 12) + "..." : key,
        population: expensesByCategory[key],
        color: colorsList[index % colorsList.length],
        legendFontColor: colors.text,
        legendFontSize: 11,
      };
    })
    .sort((a, b) => b.population - a.population)
    .slice(0, 5); // Ambil 5 terbesar

  // 2. Olah Data untuk Bar Chart (Pemasukan vs Pengeluaran 3 Bulan Terakhir)
  // (Logika disederhanakan: mengambil 6 transaksi terakhir sebagai sampel)
  const recentTxs = txs.slice(0, 6).reverse();
  const barData = {
    labels: recentTxs.map((t) => t.date.slice(5, 10)), // Tampilkan tgl & bulan (MM-DD)
    datasets: [
      {
        data: recentTxs.map((t) => t.amount / 1000000), // Dibagi 1jt agar grafik tidak kepanjangan
        color: (opacity = 1) => `rgba(15, 118, 110, ${opacity})`, // Warna Primary
      },
    ],
  };

  // 3. Fungsi Export ke Excel
  const handleExportExcel = async () => {
    try {
      if (txs.length === 0)
        return Alert.alert("Belum ada data untuk di-export");

      // Siapkan data (terjemahkan key kategori menjadi label)
      const dataToExport = txs.map((t) => ({
        Tanggal: t.date,
        Siklus: t.period,
        PIC: t.pic,
        Jenis: t.type,
        Pos: budgets.find((b) => b.key === t.category)?.label || t.category,
        Nominal: t.amount,
        Keterangan: t.note,
      }));

      // Buat worksheet & workbook
      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Transaksi");

      // Convert ke Base64
      const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });

      // Simpan ke HP
      const uri = FileSystem.cacheDirectory + "Laporan_Keuangan.xlsx";
      await FileSystem.writeAsStringAsync(uri, wbout, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Buka menu Share (bisa kirim ke WA, Email, atau simpan ke File)
      await Sharing.shareAsync(uri, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Export Laporan Keuangan",
        UTI: "com.microsoft.excel.xlsx",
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

      {/* Tombol Toggle Chart */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, chartType === "pie" && styles.toggleActive]}
          onPress={() => setChartType("pie")}
        >
          <Text
            style={[styles.toggleText, chartType === "pie" && styles.textWhite]}
          >
            Pie (Pengeluaran)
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

      {/* Render Chart */}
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

      {/* Tombol Export Excel */}
      <TouchableOpacity style={styles.exportBtn} onPress={handleExportExcel}>
        <Ionicons name="download-outline" size={20} color="#fff" />
        <Text style={styles.exportText}>Export Semua Data ke Excel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// Konfigurasi Warna Chart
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
