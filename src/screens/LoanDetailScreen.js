// src/screens/LoanDetailScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Card from "../components/Card";
import ProgressBar from "../components/ProgressBar";
import EnvelopePicker from "../components/EnvelopePicker";
import LoanFormModal from "../components/LoanFormModal";
import LoadingModal from "../components/LoadingModal";
import { colors, spacing, radius, formatRp } from "../theme";
import { useLoans } from "../context/LoanContext";
import { useBudgets } from "../context/BudgetContext";

export default function LoanDetailScreen({ route, navigation }) {
  const { loanId } = route.params;
  const { loans, markPaid, deleteLoan } = useLoans();
  const { recordTransaction } = useBudgets();

  const [showEditForm, setShowEditForm] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payFromId, setPayFromId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const loan = loans.find((l) => l.id === loanId);
  if (!loan)
    return <Text style={{ padding: 20 }}>Cicilan tidak ditemukan.</Text>;

  const totalMonths = loan.tenorYears * 12;
  const remaining = totalMonths - loan.paidMonths;
  const progress = (loan.paidMonths / totalMonths) * 100;
  const currentPhase = loan.phases.find(
    (p) =>
      loan.paidMonths + 1 >= p.startMonth && loan.paidMonths + 1 <= p.endMonth,
  );
  const monthly = currentPhase ? currentPhase.monthlyAmount : 0;

  const handlePay = async () => {
    if (!payFromId)
      return Alert.alert("Pilih sumber dana (Kantong) terlebih dahulu");
    if (!monthly || monthly <= 0)
      return Alert.alert("Cicilan bulan ini tidak valid");

    Alert.alert(
      "Konfirmasi Bayar Cicilan",
      `Bayar ${formatRp(monthly)} dari Kantong yang dipilih?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Bayar",
          onPress: async () => {
            setIsLoading(true);
            try {
              await recordTransaction({
                type: "Pengeluaran",
                amount: monthly,
                from: payFromId,
                to: null,
                date: new Date().toISOString().slice(0, 10),
                period: "Cicilan",
                pic: "Sistem",
                note: `Cicilan ${loan.name} (bulan ke-${loan.paidMonths + 1})`,
              });
              await markPaid(loan.id);
              setIsLoading(false);
              setShowPayModal(false);
              setPayFromId(null);
              Alert.alert(
                "Berhasil",
                "Cicilan tercatat dan status diperbarui.",
              );
            } catch (e) {
              setIsLoading(false);
              Alert.alert("Gagal", e.message);
            }
          },
        },
      ],
    );
  };

  const handleDelete = () => {
    Alert.alert(
      "Hapus Cicilan",
      `Yakin ingin menghapus cicilan "${loan.name}"? Riwayat pembayaran tidak akan dikembalikan.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              await deleteLoan(loan.id);
              setIsLoading(false);
              navigation.goBack();
            } catch (e) {
              setIsLoading(false);
              Alert.alert("Gagal", e.message);
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Card>
        <View style={styles.headerRow}>
          <Text style={styles.loanName}>{loan.name}</Text>
          <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="trash" size={22} color={colors.danger} />
          </TouchableOpacity>
        </View>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.label}>Cicilan Bulan Ini</Text>
            <Text style={styles.value}>{formatRp(monthly)}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.label}>Sisa Bulan</Text>
            <Text style={styles.value}>{remaining} bulan</Text>
          </View>
        </View>
        <ProgressBar percent={progress / 100} />
        <Text style={styles.sub}>
          Progress {progress.toFixed(0)}% ({loan.paidMonths}/{totalMonths}{" "}
          bulan)
        </Text>
        <Text style={styles.sub}>
          Sisa Pokok (estimasi):{" "}
          {formatRp(loan.principal - loan.paidMonths * monthly)}
        </Text>

        <TouchableOpacity
          style={styles.payBtn}
          onPress={() => setShowPayModal(true)}
        >
          <Ionicons name="cash" size={18} color="#fff" />
          <Text style={styles.payText}>Bayar Cicilan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => setShowEditForm(true)}
        >
          <Ionicons name="create" size={18} color={colors.primary} />
          <Text style={styles.editText}>Edit Skema</Text>
        </TouchableOpacity>
      </Card>

      <LoanFormModal
        visible={showEditForm}
        onClose={() => setShowEditForm(false)}
        loan={loan}
      />

      <Modal
        visible={showPayModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowPayModal(false);
          setPayFromId(null);
        }}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.sheetTitle}>Bayar Cicilan</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowPayModal(false);
                  setPayFromId(null);
                }}
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.infoText}>Cicilan: {loan.name}</Text>
            <Text style={styles.infoText}>Nominal: {formatRp(monthly)}</Text>
            <Text style={styles.label}>Pilih Sumber Dana (Kantong)</Text>
            <EnvelopePicker
              label="Sumber Dana"
              value={payFromId}
              onChange={setPayFromId}
              allowMainCash={true}
            />
            <TouchableOpacity
              style={styles.payConfirmBtn}
              onPress={handlePay}
              disabled={isLoading}
            >
              <Text style={styles.payConfirmText}>Bayar Sekarang</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <LoadingModal visible={isLoading} message="Memproses..." />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  loanName: { fontSize: 18, fontWeight: "800", color: colors.text },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: "600",
    marginTop: spacing.md,
    marginBottom: 6,
  },
  value: { fontSize: 16, fontWeight: "800", color: colors.text, marginTop: 2 },
  sub: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  payBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.income,
    paddingVertical: 12,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  payText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    marginTop: spacing.sm,
  },
  editText: { color: colors.primary, fontWeight: "700", fontSize: 14 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  sheetTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
  infoText: { fontSize: 13, color: colors.textMuted, marginBottom: 4 },
  payConfirmBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.income,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: "center",
  },
  payConfirmText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
