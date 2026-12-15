// src/components/RefundModal.js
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
import { colors, spacing, radius, formatRp } from "../theme";
import { useBudgets } from "../context/BudgetContext";
import CalculatorInput from "./CalculatorInput";
import { getPeriodKey } from "../constants";
import { useUser } from "../context/UserContext";
import { useSettings } from "../context/SettingsContext";

export default function RefundModal({ visible, onClose, posKey, posLabel }) {
  const { recordTransaction, calculateEnvelopeBalance } = useBudgets();
  const { currentUser } = useUser();
  const { tglGajiIstri } = useSettings();

  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const balance = calculateEnvelopeBalance(posKey);

  useEffect(() => {
    if (visible) {
      setAmount("");
      setNote("");
    }
  }, [visible]);

  const handleRefund = async () => {
    if (!amount || Number(amount) <= 0)
      return Alert.alert("Nominal tidak valid");
    if (Number(amount) > balance)
      return Alert.alert("Nominal melebihi saldo kantong");

    const date = new Date().toISOString().slice(0, 10);
    const period = getPeriodKey(date, tglGajiIstri);

    setIsLoading(true);
    try {
      await recordTransaction({
        type: "Transfer",
        amount: Number(amount),
        from: posKey,
        to: "main_cash",
        date,
        period,
        pic: currentUser,
        note: note.trim() || "Refund ke Kas Utama",
      });
      Alert.alert("Berhasil", "Dana dikembalikan ke Kas Utama", [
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
            <Text style={styles.title}>Kembalikan ke Kas Utama</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView>
            <Text style={styles.infoText}>Kantong: {posLabel}</Text>
            <Text style={styles.infoText}>
              Saldo tersedia: {formatRp(balance)}
            </Text>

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
              placeholder="mis. sisa dana bulan lalu"
            />

            <TouchableOpacity
              style={styles.btn}
              onPress={handleRefund}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Refund ke Kas Utama</Text>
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
  infoText: { fontSize: 13, color: colors.textMuted, marginBottom: 4 },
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
  btn: {
    marginTop: spacing.xl,
    backgroundColor: colors.warning,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    height: 54,
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
