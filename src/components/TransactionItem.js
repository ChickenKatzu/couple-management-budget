// src/components/TransactionItem.js
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors, spacing, formatRpPrivacy } from "../theme";
import { useBudgets } from "../context/BudgetContext";
import { usePrivacy } from "../context/PrivacyContext";

export default function TransactionItem({ tx, onDelete }) {
  const { labelOf } = useBudgets();
  const { isHidden } = usePrivacy();

  const colorOf = (type) => {
    if (type === "Pemasukan") return colors.income;
    if (type === "Alokasi") return colors.primary;
    if (type === "Transfer") return colors.warning;
    return colors.danger;
  };

  const signOf = (type) => {
    if (type === "Pemasukan") return "+";
    if (type === "Alokasi") return "→";
    if (type === "Transfer") return "⇄";
    return "-";
  };

  const fromLabel = tx.from ? labelOf(tx.from) : "-";
  const toLabel = tx.to ? labelOf(tx.to) : "-";

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={[styles.dot, { backgroundColor: colorOf(tx.type) }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {tx.type} · {formatRpPrivacy(tx.amount, isHidden)}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {tx.type === "Pemasukan"
              ? `Ke: ${toLabel}`
              : tx.type === "Pengeluaran"
                ? `Dari: ${fromLabel}`
                : `${fromLabel} → ${toLabel}`}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {tx.date} · {tx.pic} · {tx.note || "-"}
          </Text>
        </View>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={[styles.amount, { color: colorOf(tx.type) }]}>
          {signOf(tx.type)} {formatRpPrivacy(tx.amount, isHidden)}
        </Text>
        {onDelete && (
          <TouchableOpacity onPress={() => onDelete(tx.id)}>
            <Text style={styles.delete}>Hapus</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: spacing.sm,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: spacing.sm },
  title: { fontSize: 13, fontWeight: "700", color: colors.text },
  sub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  amount: { fontSize: 13, fontWeight: "700" },
  delete: { fontSize: 10, color: colors.danger, marginTop: 2 },
});
