import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors, spacing, formatRp } from "../theme";
import { useBudgets } from "../context/BudgetContext";

const colorOf = (type) => {
  if (type === "Pemasukan") return colors.income;
  if (type === "Tabungan") return colors.saving;
  return colors.expense;
};

const signOf = (type) => {
  if (type === "Pemasukan") return "+";
  if (type === "Tabungan") return "→";
  return "-";
};

export default function TransactionItem({ tx, onDelete }) {
  const { labelOf } = useBudgets();

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={[styles.dot, { backgroundColor: colorOf(tx.type) }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {labelOf(tx.category)}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {tx.date} · {tx.pic ? `${tx.pic}` : "-"} · {tx.note || tx.type}
          </Text>
        </View>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={[styles.amount, { color: colorOf(tx.type) }]}>
          {signOf(tx.type)} {formatRp(tx.amount)}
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
  title: { fontSize: 14, fontWeight: "600", color: colors.text },
  sub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  amount: { fontSize: 13, fontWeight: "700" },
  delete: { fontSize: 10, color: colors.danger, marginTop: 2 },
});
