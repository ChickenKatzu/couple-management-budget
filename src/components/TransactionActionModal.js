// src/components/TransactionActionModal.js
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
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../theme";
import { useBudgets } from "../context/BudgetContext";
import EnvelopePicker from "./EnvelopePicker";
import CalculatorInput from "./CalculatorInput";
import UserSwitcher from "./UserSwitcher";
import LoadingModal from "./LoadingModal";
import { getPeriodKey } from "../constants";
import { useUser } from "../context/UserContext";
import { useSettings } from "../context/SettingsContext";

export default function TransactionActionModal({
  visible,
  onClose,
  actionType,
}) {
  const { recordTransaction } = useBudgets();
  const { currentUser } = useUser();
  const { tglGajiIstri } = useSettings();

  const [amount, setAmount] = useState("");
  const [fromId, setFromId] = useState(null);
  const [toId, setToId] = useState(null);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setAmount("");
      setFromId(null);
      setToId(null);
      setNote("");
      setDate(new Date()); // Reset ke hari ini
    }
  }, [visible, actionType]);

  const dateString = date.toISOString().slice(0, 10);
  const period = getPeriodKey(dateString, tglGajiIstri);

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

  const handleSave = async () => {
    if (!amount || Number(amount) <= 0)
      return Alert.alert("Nominal tidak valid");

    let txData = {
      type: actionType,
      amount: Number(amount),
      date: dateString,
      period,
      pic: currentUser,
      note: note.trim(),
    };

    if (actionType === "Pemasukan") {
      txData.from = null;
      txData.to = "main_cash";
    } else if (actionType === "Alokasi") {
      if (!toId) return Alert.alert("Pilih kantong tujuan");
      txData.from = "main_cash";
      txData.to = toId;
    } else if (actionType === "Transfer") {
      if (!fromId || !toId) return Alert.alert("Pilih kantong asal dan tujuan");
      if (fromId === toId)
        return Alert.alert("Tidak bisa transfer ke kantong yang sama");
      txData.from = fromId;
      txData.to = toId;
    } else if (actionType === "Pengeluaran") {
      if (!fromId) return Alert.alert("Pilih sumber dana");
      txData.from = fromId;
      txData.to = null;
    }

    setIsLoading(true);
    try {
      await recordTransaction(txData);
      setIsLoading(false);
      Alert.alert("Berhasil", "Transaksi tersimpan", [
        { text: "OK", onPress: onClose },
      ]);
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>{actionType}</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: spacing.xl }}
            >
              <UserSwitcher />

              {/* --- TANGGAL TRANSAKSI --- */}
              <Text style={styles.label}>Tanggal Transaksi</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateText}>{formatDisplayDate(date)}</Text>
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={colors.primary}
                />
              </TouchableOpacity>
              <Text style={styles.subMuted}>
                Akan masuk siklus:{" "}
                <Text style={{ fontWeight: "bold", color: colors.primary }}>
                  {period}
                </Text>
              </Text>

              {showDatePicker && (
                <View>
                  {Platform.OS === "ios" && (
                    <View style={styles.iosPickerContainer}>
                      <View style={styles.iosPickerHeader}>
                        <Text
                          style={{ fontWeight: "bold", color: colors.primary }}
                        >
                          Pilih Tanggal
                        </Text>
                        <TouchableOpacity
                          onPress={() => setShowDatePicker(false)}
                        >
                          <Text
                            style={{
                              color: colors.primary,
                              fontWeight: "bold",
                            }}
                          >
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

              {actionType === "Alokasi" && (
                <EnvelopePicker
                  label="Kantong Tujuan"
                  value={toId}
                  onChange={setToId}
                  allowMainCash={false}
                />
              )}

              {actionType === "Transfer" && (
                <>
                  <EnvelopePicker
                    label="Dari Kantong"
                    value={fromId}
                    onChange={setFromId}
                    allowMainCash={true}
                    excludeId={toId}
                  />
                  <View style={{ height: 10 }} />
                  <EnvelopePicker
                    label="Ke Kantong"
                    value={toId}
                    onChange={setToId}
                    allowMainCash={true}
                    excludeId={fromId}
                  />
                </>
              )}

              {actionType === "Pengeluaran" && (
                <EnvelopePicker
                  label="Sumber Dana"
                  value={fromId}
                  onChange={setFromId}
                  allowMainCash={true}
                />
              )}

              {actionType === "Pemasukan" && (
                <Text style={styles.infoText}>
                  Pemasukan akan otomatis masuk ke Kas Utama.
                </Text>
              )}

              <Text style={styles.label}>Nominal (Rp)</Text>
              <CalculatorInput
                value={amount}
                onApply={(val) => setAmount(String(val))}
              />

              <Text style={styles.label}>Keterangan</Text>
              <TextInput
                style={styles.input}
                value={note}
                onChangeText={setNote}
                placeholder="mis. belanja bulanan"
              />

              <TouchableOpacity
                style={styles.btn}
                onPress={handleSave}
                disabled={isLoading}
              >
                <Text style={styles.btnText}>Simpan</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
        <LoadingModal
          visible={isLoading}
          message={`Menyimpan ${actionType}...`}
        />
      </KeyboardAvoidingView>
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
  subMuted: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 6,
    marginBottom: spacing.sm,
  },
  infoText: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: "italic",
    marginBottom: spacing.sm,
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
  dateText: { fontSize: 15, color: colors.text, fontWeight: "600" },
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
  btn: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    height: 54,
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
