// src/screens/PosDetailScreen.js
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { BarChart } from "react-native-chart-kit";
import Card from "../components/Card";
import ProgressBar from "../components/ProgressBar";
import { colors, spacing, radius, formatRp } from "../theme";
import { loadTransactions } from "../storage";
import { useBudgets } from "../context/BudgetContext";

const screenWidth = Dimensions.get("window").width;

export default function PosDetailScreen({ route, navigation }) {
  const { posKey, posLabel, period } = route.params; // Data dikirim dari Dashboard
  const { budgets } = useBudgets();

  const [txs, setTxs] = useState([]);
  const posData = budgets.find((b) => b.key === posKey);

  useFocusEffect(
    useCallback(() => {
      loadTransactions().then(setTxs);
    }, []),
  );

  // Filter transaksi khusus untuk pos ini DAN periode ini
  const filteredTxs = txs.filter(
    (t) => t.category === posKey && t.period === period,
  );

  const totalUsed = filteredTxs.reduce((sum, t) => sum + Number(t.amount), 0);
  const pct = posData?.budget > 0 ? totalUsed / posData.budget : 0;
  const sisa = (posData?.budget || 0) - totalUsed;

  // Olah data untuk grafik (dikelompokkan berdasarkan tanggal)
  // Kita ambil maksimal 7 transaksi terakhir agar grafik tidak sesak
  const chartData = filteredTxs.slice(0, 7).reverse();
  const barData = {
    labels: chartData.map((t) => t.date.slice(8, 10)), // Ambil tanggal (DD)
    datasets: [
      {
        data: chartData.map((t) => t.amount),
        color: (opacity = 1) => `rgba(15, 118, 110, ${opacity})`,
      },
    ],
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      {/* Ringkasan Pos */}
      <Card>
        <Text style={styles.posTitle}>{posLabel}</Text>
        <Text style={styles.periodText}>Siklus: {period}</Text>

        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.label}>Terpakai</Text>
            <Text style={styles.value}>{formatRp(totalUsed)}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.label}>Sisa Anggaran</Text>
            <Text
              style={[
                styles.value,
                { color: sisa < 0 ? colors.danger : colors.income },
              ]}
            >
              {formatRp(sisa)}
            </Text>
          </View>
        </View>
        <ProgressBar percent={pct} />
        <Text style={styles.subMuted}>
          Dari total anggaran {formatRp(posData?.budget || 0)}
        </Text>
      </Card>

      {/* Grafik Tren */}
      {chartData.length > 0 && (
        <Card style={{ alignItems: "center", paddingHorizontal: 0 }}>
          <Text
            style={[
              styles.sectionTitle,
              { alignSelf: "flex-start", marginLeft: spacing.lg },
            ]}
          >
            Tren Pengeluaran (Transaksi Terakhir)
          </Text>
          <BarChart
            data={barData}
            width={screenWidth - 40}
            height={200}
            yAxisLabel="Rp"
            yAxisSuffix=""
            chartConfig={chartConfig}
            style={{ marginTop: 10, borderRadius: 16 }}
          />
        </Card>
      )}

      {/* Riwayat Transaksi Pos Ini */}
      <Text style={styles.sectionTitle}>Riwayat Transaksi</Text>
      {filteredTxs.length === 0 ? (
        <Text style={styles.empty}>Belum ada transaksi di pos ini.</Text>
      ) : (
        filteredTxs.map((t) => (
          <Card key={t.id} style={styles.txCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.txDate}>{t.date}</Text>
                <Text style={styles.txNote}>
                  {t.note || "Tanpa keterangan"}
                </Text>
              </View>
              <Text style={styles.txAmount}>{formatRp(t.amount)}</Text>
            </View>
            <Text style={styles.txPic}>Oleh: {t.pic}</Text>
          </Card>
        ))
      )}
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
  posTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
  periodText: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  label: { fontSize: 11, color: colors.textMuted, fontWeight: "600" },
  value: { fontSize: 16, fontWeight: "800", color: colors.text },
  subMuted: { fontSize: 11, color: colors.textMuted, marginTop: 8 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  empty: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 20,
  },
  txCard: { paddingVertical: spacing.md },
  txDate: { fontSize: 12, fontWeight: "700", color: colors.primary },
  txNote: { fontSize: 13, color: colors.text, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: "800", color: colors.danger },
  txPic: { fontSize: 10, color: colors.textMuted, marginTop: 6 },
});
