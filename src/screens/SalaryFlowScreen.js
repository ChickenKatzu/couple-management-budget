import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import Card from "../components/Card";
import { colors, spacing, formatRp } from "../theme";

const istri = [
  {
    label: "Uang pribadi istri",
    amount: 1500000,
    note: "Langsung dipisah ke rekening pribadi",
  },
  {
    label: "Dana sewa rumah (tgl 1)",
    amount: 2300000,
    note: "Diamankan agar siap bayar tgl 1",
  },
  { label: "Bantuan orang tua", amount: 1000000, note: "Transfer rutin" },
  { label: "Transport istri", amount: 650000, note: "Rata-rata mingguan" },
  {
    label: "Belanja bahan makanan tahap 1",
    amount: 700000,
    note: "Kebutuhan tgl 25 s/d tgl 4",
  },
  {
    label: "Tabungan bersama (tgl 25)",
    amount: 850000,
    note: "Transfer ke rekening tabungan",
  },
];
const suami = [
  {
    label: "Uang pribadi suami",
    amount: 1500000,
    note: "Langsung dipisah ke rekening pribadi",
  },
  { label: "Transport suami", amount: 435000, note: "Rata-rata mingguan" },
  {
    label: "Belanja bahan makanan tahap 2",
    amount: 800000,
    note: "Kebutuhan tgl 5 s/d tgl 24",
  },
  {
    label: "Makan di luar/jajan bersama",
    amount: 400000,
    note: "Dana kuliner bersama",
  },
  { label: "Listrik dan air", amount: 400000, note: "Estimasi bulanan" },
  { label: "Gas LPG", amount: 200000, note: "Kebutuhan dapur" },
  {
    label: "Kebutuhan rumah tangga",
    amount: 350000,
    note: "Perlengkapan rumah",
  },
  {
    label: "Kesehatan & tak terduga",
    amount: 350000,
    note: "Dana cadangan bulanan",
  },
  {
    label: "Tabungan bersama (tgl 5)",
    amount: 565000,
    note: "Transfer ke rekening tabungan",
  },
];

const totalIstri = istri.reduce((s, i) => s + i.amount, 0);
const totalSuami = suami.reduce((s, i) => s + i.amount, 0);

function FlowCard({ title, subtitle, color, items, total, totalLabel }) {
  return (
    <Card>
      <Text style={[styles.flowTitle, { color }]}>{title}</Text>
      <Text style={styles.flowSub}>{subtitle}</Text>
      {items.map((it) => (
        <View key={it.label} style={styles.item}>
          <View style={{ flex: 1 }}>
            <Text style={styles.itemLabel}>{it.label}</Text>
            <Text style={styles.itemNote}>{it.note}</Text>
          </View>
          <Text style={styles.itemAmount}>{formatRp(it.amount)}</Text>
        </View>
      ))}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>{totalLabel}</Text>
        <Text style={[styles.totalValue, { color }]}>{formatRp(total)}</Text>
      </View>
    </Card>
  );
}

export default function SalaryFlowScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Text style={styles.title}>Alur Gaji & Aturan</Text>
      <Text style={styles.sub}>
        Panduan pembagian sesuai template Excel kamu
      </Text>

      <FlowCard
        title="Gaji Istri — Tanggal 25"
        subtitle="Total: Rp 7.000.000"
        color={colors.saving}
        items={istri}
        total={totalIstri}
        totalLabel="TOTAL GAJI ISTRI"
      />
      <FlowCard
        title="Gaji Suami — Tanggal 5"
        subtitle="Total: Rp 5.000.000"
        color={colors.income}
        items={suami}
        total={totalSuami}
        totalLabel="TOTAL GAJI SUAMI"
      />

      <Card>
        <Text style={styles.flowTitle}>Catatan Penting</Text>
        {[
          "Dana sewa Rp2.300.000 langsung disisihkan dari gaji istri tgl 25 dan dibayar tgl 1. Jangan dicampur dengan dana harian.",
          "Transport menggunakan rata-rata 52 minggu / 12 bulan. Sisa dana bulan 4 minggu disimpan menutup bulan 5 minggu.",
          "Listrik & air Rp400.000 adalah estimasi awal; evaluasi setelah 2-3 siklus.",
          "Pos kesehatan/tak terduga Rp350.000 bersifat cadangan; jika tidak terpakai hingga tgl 24, pindahkan ke Tabungan bersama.",
          "Total tabungan bersama Rp1.415.000/bulan diprioritaskan untuk Dana Darurat dahulu.",
          "Sistem zero-based: seluruh Rp12jt dialokasikan. Pengeluaran di luar pos harus ambil dari pos terkait atau disepakati.",
        ].map((t, i) => (
          <Text key={i} style={styles.note}>
            • {t}
          </Text>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 20, fontWeight: "800", color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.lg },
  flowTitle: { fontSize: 15, fontWeight: "800", marginBottom: 2 },
  flowSub: { fontSize: 11, color: colors.textMuted, marginBottom: spacing.md },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemLabel: { fontSize: 13, color: colors.text, fontWeight: "600" },
  itemNote: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  itemAmount: { fontSize: 13, fontWeight: "700", color: colors.text },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  totalLabel: { fontSize: 13, fontWeight: "800", color: colors.text },
  totalValue: { fontSize: 14, fontWeight: "800" },
  note: { fontSize: 11, color: colors.textMuted, marginTop: 6, lineHeight: 16 },
});
