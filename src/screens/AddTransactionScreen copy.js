// src/screens/AddTransactionScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { colors, spacing, radius, formatRp } from "../theme";
import { getPeriodKey } from "../constants";
import { saveTransaction } from "../storage";
import { useUser } from "../context/UserContext";
import { useSettings } from "../context/SettingsContext";
import UserSwitcher from "../components/UserSwitcher";
import BudgetPicker from "../components/BudgetPicker";

export default function AddTransactionScreen({ navigation }) {
  const { currentUser } = useUser();
  const { tglGajiIstri } = useSettings();

  const [type, setType] = useState("Pengeluaran");
  const [category, setCategory] = useState(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  // Default tanggal hari ini (YYYY-MM-DD)
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);

  // Hitung otomatis masuk siklus bulan apa berdasarkan input tanggal
  const predictedPeriod = getPeriodKey(date, tglGajiIstri);

  const onSubmit = async () => {
    if (!category) return Alert.alert("Pilih pos anggaran terlebih dahulu");
    if (!amount || Number(amount) <= 0)
      return Alert.alert("Nominal harus lebih dari 0");

    // Validasi format tanggal sederhana
    if (!date || date.length !== 10)
      return Alert.alert("Format tanggal harus YYYY-MM-DD");

    await saveTransaction({
      type,
      category: category.key,
      amount: Number(amount),
      note: note.trim(),
      period: predictedPeriod, // Simpan periode yang dihitung otomatis
      date: date, // Simpan tanggal asli
      pic: currentUser,
    });

    setAmount("");
    setNote("");
    setCategory(null);
    setDate(today); // Reset ke hari ini

    Alert.alert("Berhasil", `Transaksi tersimpan oleh ${currentUser}`, [
      { text: "OK", onPress: () => navigation.navigate("Dashboard") },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
      >
        <Text style={styles.title}>Catat Transaksi</Text>

        <UserSwitcher />

        <Text style={styles.label}>Jenis Transaksi</Text>
        <View style={styles.typeRow}>
          {["Pemasukan", "Pengeluaran", "Tabungan"].map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => {
                setType(t);
                setCategory(null);
              }}
              style={[styles.typeBtn, type === t && styles.typeBtnActive]}
            >
              <Text
                style={[styles.typeText, type === t && styles.typeTextActive]}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Tanggal Transaksi (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="2026-12-10"
          keyboardType="numbers-and-punctuation"
        />
        <Text style={styles.subMuted}>
          Akan masuk siklus:{" "}
          <Text style={{ fontWeight: "bold", color: colors.primary }}>
            {predictedPeriod}
          </Text>
        </Text>

        <Text style={[styles.label, { marginTop: spacing.md }]}>
          Pos Anggaran / Sumber
        </Text>
        <BudgetPicker
          type={type}
          value={category?.key}
          onChange={setCategory}
        />

        <Text style={[styles.label, { marginTop: spacing.lg }]}>
          Nominal (Rp)
        </Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={amount}
          onChangeText={(v) => setAmount(v.replace(/[^0-9]/g, ""))}
          placeholder="0"
        />
        {amount ? <Text style={styles.preview}>{formatRp(amount)}</Text> : null}

        <Text style={[styles.label, { marginTop: spacing.lg }]}>
          Keterangan (opsional)
        </Text>
        <TextInput
          style={styles.input}
          value={note}
          onChangeText={setNote}
          placeholder="mis. belanja mingguan pasar"
        />

        <TouchableOpacity style={styles.submit} onPress={onSubmit}>
          <Text style={styles.submitText}>
            Simpan Transaksi (oleh {currentUser})
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  subMuted: { fontSize: 11, color: colors.textMuted, marginTop: 6 },
  typeRow: { flexDirection: "row", marginBottom: spacing.lg, gap: 8 },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  typeBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeText: { fontSize: 12, fontWeight: "600", color: colors.text },
  typeTextActive: { color: "#fff" },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    color: colors.text,
  },
  preview: {
    marginTop: 6,
    fontSize: 13,
    color: colors.primary,
    fontWeight: "700",
  },
  submit: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: "center",
  },
  submitText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
