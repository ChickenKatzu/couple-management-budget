// src/components/LoanFormModal.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../theme";
import { useLoans } from "../context/LoanContext";
import LoadingModal from "./LoadingModal";

export default function LoanFormModal({ visible, onClose, loan }) {
  const { addLoan, updateLoan } = useLoans();
  const [name, setName] = useState("");
  const [totalLoan, setTotalLoan] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [tenorYears, setTenorYears] = useState("");
  const [phases, setPhases] = useState([
    {
      startMonth: 1,
      endMonth: 60,
      monthlyAmount: 1700000,
      interestRate: 0,
      note: "",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (loan) {
      setName(loan.name);
      setTotalLoan(String(loan.totalLoan));
      setDownPayment(String(loan.downPayment));
      setTenorYears(String(loan.tenorYears));
      setPhases(loan.phases || []);
    } else {
      setName("");
      setTotalLoan("");
      setDownPayment("");
      setTenorYears("");
      setPhases([
        {
          startMonth: 1,
          endMonth: 60,
          monthlyAmount: 1700000,
          interestRate: 0,
          note: "",
        },
      ]);
    }
  }, [loan, visible]);

  const addPhase = () => {
    const last = phases[phases.length - 1];
    setPhases([
      ...phases,
      {
        startMonth: last.endMonth + 1,
        endMonth: last.endMonth + 60,
        monthlyAmount: 0,
        interestRate: 0,
        note: "",
      },
    ]);
  };

  const updatePhase = (index, patch) => {
    setPhases(phases.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  };

  const removePhase = (index) => {
    setPhases(phases.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name || !totalLoan || !tenorYears)
      return Alert.alert("Nama, total, dan tenor wajib diisi");
    const payload = {
      name,
      totalLoan: Number(totalLoan),
      downPayment: Number(downPayment || 0),
      principal: Number(totalLoan) - Number(downPayment || 0),
      tenorYears: Number(tenorYears),
      phases,
      paidMonths: loan?.paidMonths || 0,
      startDate: loan?.startDate || new Date().toISOString().slice(0, 10),
    };
    setIsLoading(true);
    try {
      if (loan) await updateLoan(loan.id, payload);
      else await addLoan(payload);
      setIsLoading(false);
      onClose();
    } catch (e) {
      setIsLoading(false);
      Alert.alert("Gagal", e.message);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {loan ? "Edit Cicilan" : "Tambah Cicilan"}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            <Text style={styles.label}>Nama Cicilan</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="mis. KPR Rumah"
            />
            <Text style={styles.label}>Total Cicilan (Rp)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={totalLoan}
              onChangeText={setTotalLoan}
              placeholder="650000000"
            />
            <Text style={styles.label}>DP (Rp)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={downPayment}
              onChangeText={setDownPayment}
              placeholder="25000000"
            />
            <Text style={styles.label}>Tenor (Tahun)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={tenorYears}
              onChangeText={setTenorYears}
              placeholder="20"
            />

            <Text style={styles.label}>Skema Bertingkat (Phases)</Text>
            {phases.map((p, i) => (
              <View key={i} style={styles.phaseBox}>
                <View style={styles.rowBetween}>
                  <Text style={styles.phaseTitle}>Fase {i + 1}</Text>
                  <TouchableOpacity onPress={() => removePhase(i)}>
                    <Ionicons name="trash" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={styles.smallLabel}>Mulai Bulan</Text>
                  <TextInput
                    style={[styles.input, { width: 80 }]}
                    keyboardType="numeric"
                    value={String(p.startMonth)}
                    onChangeText={(v) =>
                      updatePhase(i, { startMonth: Number(v) })
                    }
                  />
                  <Text style={styles.smallLabel}>Sampai Bulan</Text>
                  <TextInput
                    style={[styles.input, { width: 80 }]}
                    keyboardType="numeric"
                    value={String(p.endMonth)}
                    onChangeText={(v) =>
                      updatePhase(i, { endMonth: Number(v) })
                    }
                  />
                </View>
                <Text style={styles.smallLabel}>Cicilan/Bulan (Rp)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={String(p.monthlyAmount)}
                  onChangeText={(v) =>
                    updatePhase(i, { monthlyAmount: Number(v) })
                  }
                />
                <Text style={styles.smallLabel}>Bunga (%)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={String(p.interestRate)}
                  onChangeText={(v) =>
                    updatePhase(i, { interestRate: Number(v) })
                  }
                />
              </View>
            ))}
            <TouchableOpacity style={styles.addPhaseBtn} onPress={addPhase}>
              <Ionicons
                name="add-circle-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.addPhaseText}>Tambah Fase</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              disabled={isLoading}
            >
              <Text style={styles.saveText}>Simpan</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
      <LoadingModal visible={isLoading} message="Menyimpan cicilan..." />
    </Modal>
  );
}

const styles = StyleSheet.create({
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
  title: { fontSize: 18, fontWeight: "800", color: colors.text },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "600",
    marginTop: spacing.md,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 14,
    color: colors.text,
  },
  phaseBox: {
    backgroundColor: colors.bg,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  phaseTitle: { fontSize: 13, fontWeight: "700", color: colors.text },
  smallLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: "600",
    marginTop: spacing.sm,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addPhaseBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  addPhaseText: { color: colors.primary, fontWeight: "700" },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: "center",
    marginTop: spacing.lg,
  },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
