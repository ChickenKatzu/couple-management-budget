// src/screens/AddTransactionScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../theme";
import TransactionActionModal from "../components/TransactionActionModal";

export default function AddTransactionScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [actionType, setActionType] = useState("Pengeluaran");

  const openModal = (type) => {
    setActionType(type);
    setModalVisible(true);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg }}
    >
      <Text style={styles.title}>Tambah Transaksi</Text>

      <TouchableOpacity
        style={styles.card}
        onPress={() => openModal("Alokasi")}
      >
        <Ionicons name="arrow-redo-circle" size={32} color={colors.primary} />
        <Text style={styles.cardTitle}>Alokasi ke Kantong</Text>
        <Text style={styles.cardSub}>
          Pindahkan dana dari Kas Utama ke Kantong
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => openModal("Transfer")}
      >
        <Ionicons name="swap-horizontal" size={32} color={colors.primary} />
        <Text style={styles.cardTitle}>Transfer Antar Kantong</Text>
        <Text style={styles.cardSub}>
          Pindahkan saldo dari Kantong A ke Kantong B
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => openModal("Pengeluaran")}
      >
        <Ionicons name="cart" size={32} color={colors.danger} />
        <Text style={styles.cardTitle}>Pengeluaran</Text>
        <Text style={styles.cardSub}>
          Catat belanja dari Kantong atau Kas Utama
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => openModal("Pemasukan")}
      >
        <Ionicons name="cash" size={32} color={colors.income} />
        <Text style={styles.cardTitle}>Pemasukan</Text>
        <Text style={styles.cardSub}>
          Catat gaji atau pemasukan lain ke Kas Utama
        </Text>
      </TouchableOpacity>

      <TransactionActionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        actionType={actionType}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.sm,
  },
  cardSub: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
});
