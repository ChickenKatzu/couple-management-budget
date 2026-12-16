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
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../theme";
import { useBudgets } from "../context/BudgetContext";
import EnvelopePicker from "./EnvelopePicker";
import CalculatorInput from "./CalculatorInput";
import UserSwitcher from "./UserSwitcher"; // <-- TAMBAHKAN IMPORT INI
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
  const [date] = useState(new Date().toISOString().slice(0, 10));
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setAmount("");
      setFromId(null);
      setToId(null);
      setNote("");
    }
  }, [visible, actionType]);

  const period = getPeriodKey(date, tglGajiIstri);

  const handleSave = async () => {
    if (!amount || Number(amount) <= 0)
      return Alert.alert("Nominal tidak valid");

    let txData = {
      type: actionType,
      amount: Number(amount),
      date,
      period,
      pic: currentUser, // <-- Mengambil dari UserSwitcher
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
      Alert.alert("Berhasil", "Transaksi tersimpan", [
        { text: "OK", onPress: onClose },
      ]);
    } catch (e) {
      Alert.alert("Gagal", e.message);
    } finally {
      setIsLoading(false);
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
            <Text style={styles.title}>{actionType}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView>
            {/* TAMBAHKAN USER SWITCHER DI SINI */}
            <UserSwitcher />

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
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Simpan</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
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
