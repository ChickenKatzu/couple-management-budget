// src/screens/LoanScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Card from "../components/Card";
import ProgressBar from "../components/ProgressBar";
import { colors, spacing, radius, formatRp } from "../theme";
import { useLoans } from "../context/LoanContext";
import LoanFormModal from "../components/LoanFormModal";

export default function LoanScreen({ navigation }) {
  const { loans } = useLoans();
  const [showForm, setShowForm] = useState(false);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>Cicilan</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setShowForm(true)}
        >
          <Ionicons name="add-circle" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {loans.length === 0 && (
        <Text style={styles.empty}>
          Belum ada cicilan. Tambah untuk mulai melacak.
        </Text>
      )}

      {loans.map((loan) => {
        const totalMonths = loan.tenorYears * 12;
        const remaining = totalMonths - loan.paidMonths;
        const progress = (loan.paidMonths / totalMonths) * 100;
        const currentPhase = loan.phases.find(
          (p) =>
            loan.paidMonths + 1 >= p.startMonth &&
            loan.paidMonths + 1 <= p.endMonth,
        );
        const monthly = currentPhase ? currentPhase.monthlyAmount : 0;

        return (
          <TouchableOpacity
            key={loan.id}
            onPress={() =>
              navigation.navigate("LoanDetail", { loanId: loan.id })
            }
          >
            <Card style={{ paddingVertical: spacing.md }}>
              <View style={styles.rowBetween}>
                <Text style={styles.loanName}>{loan.name}</Text>
                <Text style={styles.monthly}>{formatRp(monthly)}/bln</Text>
              </View>
              <Text style={styles.sub}>
                Sisa {remaining} bulan dari {totalMonths} bulan
              </Text>
              <ProgressBar percent={progress / 100} />
              <View style={[styles.rowBetween, { marginTop: 4 }]}>
                <Text style={styles.sub}>Progress {progress.toFixed(0)}%</Text>
                <Text style={styles.sub}>
                  Sisa Pokok{" "}
                  {formatRp(loan.principal - loan.paidMonths * monthly)}
                </Text>
              </View>
            </Card>
          </TouchableOpacity>
        );
      })}

      <LoanFormModal visible={showForm} onClose={() => setShowForm(false)} />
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
  title: { fontSize: 20, fontWeight: "800", color: colors.text },
  addBtn: { padding: 4 },
  loanName: { fontSize: 15, fontWeight: "700", color: colors.text },
  monthly: { fontSize: 14, fontWeight: "800", color: colors.primary },
  sub: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  empty: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 40,
  },
});
