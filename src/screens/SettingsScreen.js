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
import { colors, spacing, radius } from "../theme";
import { useSettings } from "../context/SettingsContext";

export default function SettingsScreen() {
  const { tglGajiIstri, tglGajiSuami, saveSettings } = useSettings();
  const [istri, setIstri] = useState(String(tglGajiIstri));
  const [suami, setSuami] = useState(String(tglGajiSuami));

  const handleSave = () => {
    const i = parseInt(istri);
    const s = parseInt(suami);
    if (i < 1 || i > 31 || s < 1 || s > 31) {
      return Alert.alert("Error", "Tanggal harus antara 1 sampai 31");
    }
    saveSettings(i, s);
    Alert.alert(
      "Berhasil",
      "Tanggal gaji diperbarui. Siklus transaksi akan menyesuaikan otomatis.",
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: spacing.lg }}
    >
      <Text style={styles.title}>Pengaturan Siklus Gaji</Text>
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 4,
  },
  sub: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.lg },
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
});
