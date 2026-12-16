// src/screens/PosDetailScreen.js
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
import RefundModal from "../components/RefundModal";
import EyeButton from "../components/EyeButton";
import { colors, spacing, radius, formatRpPrivacy } from "../theme";
import { useBudgets } from "../context/BudgetContext";
import { usePrivacy } from "../context/PrivacyContext";

export default function PosDetailScreen({ route }) {
  const { posKey, posLabel } = route.params;
  const { budgets, transactions, calculateEnvelopeBalance } = useBudgets();
  const { isHidden } = usePrivacy();
  const [refundVisible, setRefundVisible] = useState(false);

  const budget = budgets.find((b) => b.id === posKey);
  const balance = calculateEnvelopeBalance(posKey);
  const target = Number(budget?.target || 0);

  const relatedTxs = transactions.filter(
    (tx) => tx.from === posKey || tx.to === posKey,
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
    >
      <Card>
        <View style={styles.headerRow}>
          <Text style={styles.posTitle}>{posLabel}</Text>
          <EyeButton size={22} color={colors.text} />
        </View>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.label}>Saldo Saat Ini</Text>
            <Text
              style={[
                styles.value,
                { color: balance < 0 ? colors.danger : colors.text },
              ]}
            >
              {formatRpPrivacy(balance, isHidden)}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.label}>Target Bulanan</Text>
            <Text style={styles.value}>
              {formatRpPrivacy(target, isHidden)}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.refundBtn}
          onPress={() => setRefundVisible(true)}
        >
          <Ionicons name="arrow-undo" size={16} color="#fff" />
          <Text style={styles.refundText}>Kembalikan ke Kas Utama</Text>
        </TouchableOpacity>
      </Card>

      <Text style={styles.sectionTitle}>Riwayat Transaksi Kantong Ini</Text>
      {relatedTxs.length === 0 ? (
        <Text style={styles.empty}>Belum ada transaksi.</Text>
      ) : (
        relatedTxs.map((tx) => (
          <Card key={tx.id} style={styles.txCard}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={styles.txType}>{tx.type}</Text>
                <Text style={styles.txNote}>
                  {tx.note || "Tanpa keterangan"}
                </Text>
              </View>
              <Text
                style={[
                  styles.txAmount,
                  { color: tx.to === posKey ? colors.income : colors.danger },
                ]}
              >
                {tx.to === posKey ? "+" : "-"}{" "}
                {formatRpPrivacy(tx.amount, isHidden)}
              </Text>
            </View>
          </Card>
        ))
      )}

      <RefundModal
        visible={refundVisible}
        onClose={() => setRefundVisible(false)}
        posKey={posKey}
        posLabel={posLabel}
      />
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
  posTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  label: { fontSize: 11, color: colors.textMuted, fontWeight: "600" },
  value: { fontSize: 18, fontWeight: "800", marginTop: 2 },
  refundBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.warning,
    paddingVertical: 12,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  refundText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  txCard: { paddingVertical: spacing.md },
  txType: { fontSize: 13, fontWeight: "700", color: colors.primary },
  txNote: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: "800" },
  empty: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 20,
  },
});
