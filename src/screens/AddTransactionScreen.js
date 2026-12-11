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
  ActivityIndicator,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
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
  const [isLoading, setIsLoading] = useState(false);

  const today = new Date();
  const [date, setDate] = useState(today);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const dateString = date.toISOString().slice(0, 10);
  const predictedPeriod = getPeriodKey(dateString, tglGajiIstri);

  const formatDisplayDate = (d) => {
    const options = { day: "numeric", month: "short", year: "numeric" };
    return d.toLocaleDateString("id-ID", options);
  };

  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const onDateDismiss = () => {
    setShowDatePicker(false);
  };

  const onSubmit = async () => {
    if (!category) return Alert.alert("Pilih pos anggaran terlebih dahulu");
    if (!amount || Number(amount) <= 0)
      return Alert.alert("Nominal harus lebih dari 0");

    setIsLoading(true);

    const success = await saveTransaction({
      type,
      category: category.key,
      amount: Number(amount),
      note: note.trim(),
      period: predictedPeriod,
      date: dateString,
      pic: currentUser,
    });

    setIsLoading(false);

    if (success) {
      setAmount("");
      setNote("");
      setCategory(null);
      setDate(today);

      Alert.alert("Berhasil", `Transaksi tersimpan oleh ${currentUser}`, [
        { text: "OK", onPress: () => navigation.navigate("Dashboard") },
      ]);
    } else {
      Alert.alert(
        "Gagal",
        "Terjadi kesalahan saat menyimpan ke server. Periksa koneksi internet.",
      );
    }
  };

  return (
    // PERBAIKAN: Behavior diubah khusus untuk Android
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }} // Padding bawah diperbesar
        keyboardShouldPersistTaps="handled" // Agar bisa langsung klik tombol saat keyboard muncul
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

        <Text style={styles.label}>Tanggal Transaksi</Text>
        <TouchableOpacity
          style={styles.dateInput}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateText}>{formatDisplayDate(date)}</Text>
          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
        </TouchableOpacity>

        <Text style={styles.subMuted}>
          Akan masuk siklus:{" "}
          <Text style={{ fontWeight: "bold", color: colors.primary }}>
            {predictedPeriod}
          </Text>
        </Text>

        {showDatePicker && (
          <View>
            {Platform.OS === "ios" && (
              <View style={styles.iosPickerContainer}>
                <View style={styles.iosPickerHeader}>
                  <Text style={{ fontWeight: "bold", color: colors.primary }}>
                    Pilih Tanggal
                  </Text>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text style={{ color: colors.primary, fontWeight: "bold" }}>
                      Selesai
                    </Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="inline"
                  onValueChange={onDateChange}
                  onDismiss={onDateDismiss}
                />
              </View>
            )}

            {Platform.OS === "android" && (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                onValueChange={onDateChange}
                onDismiss={onDateDismiss}
              />
            )}
          </View>
        )}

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

        <TouchableOpacity
          style={styles.submit}
          onPress={onSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>
              Simpan Transaksi (oleh {currentUser})
            </Text>
          )}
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
  subMuted: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 6,
    marginBottom: spacing.sm,
  },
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
    justifyContent: "center",
    height: 54,
  },
  submitText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  dateInput: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: { fontSize: 16, color: colors.text, fontWeight: "600" },
  iosPickerContainer: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  iosPickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
