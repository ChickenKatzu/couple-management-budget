// src/screens/SettingsScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../theme";
import { useSettings } from "../context/SettingsContext";
import { useBudgets } from "../context/BudgetContext";
import { db } from "../firebase";
import { collection, getDocs, writeBatch, doc } from "firebase/firestore";

export default function SettingsScreen({ navigation }) {
  const { tglGajiIstri, tglGajiSuami, saveSettings } = useSettings();
  const { budgets, incomes } = useBudgets();
  const [istri, setIstri] = useState(String(tglGajiIstri));
  const [suami, setSuami] = useState(String(tglGajiSuami));
  const [isResetting, setIsResetting] = useState(false);

  const handleSave = () => {
    const i = parseInt(istri);
    const s = parseInt(suami);
    if (i < 1 || i > 31 || s < 1 || s > 31) {
      return Alert.alert("Error", "Tanggal harus antara 1 sampai 31");
    }
    saveSettings(i, s);
    Alert.alert("Berhasil", "Tanggal gaji diperbarui.");
  };

  const handleResetData = () => {
    Alert.alert(
      "Reset Semua Data",
      "Semua transaksi, kantong, dan saldo akan dihapus permanen. Yakin?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            setIsResetting(true);
            try {
              const batch = writeBatch(db);
              // Hapus semua transaksi
              const txSnap = await getDocs(collection(db, "transactions"));
              txSnap.forEach((doc) => batch.delete(doc.ref));
              // Hapus semua budgets
              const bSnap = await getDocs(collection(db, "budgets"));
              bSnap.forEach((doc) => batch.delete(doc.ref));
              // Hapus semua incomes
              const iSnap = await getDocs(collection(db, "incomes"));
              iSnap.forEach((doc) => batch.delete(doc.ref));
              // Hapus main_cash
              batch.delete(doc(db, "main_cash", "balance"));

              await batch.commit();
              Alert.alert(
                "Berhasil",
                "Semua data telah direset. Aplikasi akan memuat ulang data default.",
              );
            } catch (e) {
              Alert.alert("Gagal", e.message);
            } finally {
              setIsResetting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg }}
    >
      <Text style={styles.sectionTitle}>Menu Keuangan</Text>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate("PosAnggaran")}
      >
        <View style={styles.menuIcon}>
          <Ionicons name="pie-chart" size={20} color={colors.primary} />
        </View>
        <Text style={styles.menuText}>Pos Anggaran</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate("KelolaPos")}
      >
        <View style={styles.menuIcon}>
          <Ionicons name="settings" size={20} color={colors.primary} />
        </View>
        <Text style={styles.menuText}>Kelola Kantong</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate("AlurGaji")}
      >
        <View style={styles.menuIcon}>
          <Ionicons name="wallet" size={20} color={colors.primary} />
        </View>
        <Text style={styles.menuText}>Alur Pembagian Gaji</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
        Siklus Tanggal Gaji
      </Text>
      <Text style={styles.sub}>
        Ubah tanggal ini jika kamu pindah kerja atau gajian di tanggal berbeda.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Tanggal Gaji Istri (1-31)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={istri}
          onChangeText={setIstri}
          placeholder="25"
        />
        <Text style={[styles.label, { marginTop: 16 }]}>
          Tanggal Gaji Suami (1-31)
        </Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={suami}
          onChangeText={setSuami}
          placeholder="5"
        />
        <TouchableOpacity style={styles.btn} onPress={handleSave}>
          <Text style={styles.btnText}>Simpan Pengaturan</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
        Zona Berbahaya
      </Text>
      <TouchableOpacity
        style={styles.resetBtn}
        onPress={handleResetData}
        disabled={isResetting}
      >
        <Ionicons name="warning" size={20} color="#fff" />
        <Text style={styles.resetBtnText}>Reset Semua Data</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.md,
  },
  sub: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.lg },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F0FDFA",
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  menuText: { flex: 1, fontSize: 14, fontWeight: "600", color: colors.text },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    color: colors.text,
  },
  btn: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.danger,
    paddingVertical: 14,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  resetBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
