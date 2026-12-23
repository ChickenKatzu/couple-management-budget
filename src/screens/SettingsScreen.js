// src/screens/SettingsScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../theme";
import { useSettings } from "../context/SettingsContext";
import { useBudgets } from "../context/BudgetContext";
import LoadingModal from "../components/LoadingModal";
import {
  getSavedFirebaseConfig,
  saveFirebaseConfig,
  clearFirebaseConfig,
  db,
} from "../firebase";
import { collection, getDocs, writeBatch, doc } from "firebase/firestore";

const SETUP_GUIDE_URL =
  "https://docs.google.com/document/d/1v006AqDAA3IHPTgtuTnPNxUFXvFjIe41ToFfGJKdk5k/edit?usp=drive_link";
const TRAKTEER_URL = "https://trakteer.id/USERNAME_KAMU"; // <-- GANTI DENGAN LINK TRAKTEER KAMU

export default function SettingsScreen({ navigation }) {
  const { tglGajiIstri, tglGajiSuami, saveSettings } = useSettings();
  const [istri, setIstri] = useState(String(tglGajiIstri));
  const [suami, setSuami] = useState(String(tglGajiSuami));
  const [isResetting, setIsResetting] = useState(false);

  const [fbConfig, setFbConfig] = useState({
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: "",
  });
  const [showFbForm, setShowFbForm] = useState(false);

  useEffect(() => {
    getSavedFirebaseConfig().then((saved) => {
      if (saved) setFbConfig(saved);
    });
  }, []);

  const handleSave = () => {
    const i = parseInt(istri);
    const s = parseInt(suami);
    if (i < 1 || i > 31 || s < 1 || s > 31) {
      return Alert.alert("Error", "Tanggal harus antara 1 sampai 31");
    }
    saveSettings(i, s);
    Alert.alert("Berhasil", "Tanggal gaji diperbarui.");
  };

  const handleSaveFirebase = async () => {
    if (!fbConfig.apiKey || !fbConfig.projectId || !fbConfig.appId) {
      return Alert.alert(
        "Error",
        "API Key, Project ID, dan App ID wajib diisi",
      );
    }
    await saveFirebaseConfig(fbConfig);
    Alert.alert(
      "Berhasil",
      "Konfigurasi Firebase disimpan. Restart aplikasi untuk menerapkan.",
    );
  };

  const handleClearFirebase = async () => {
    Alert.alert("Reset Firebase", "Hapus konfigurasi Firebase?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          await clearFirebaseConfig();
          setFbConfig({
            apiKey: "",
            authDomain: "",
            projectId: "",
            storageBucket: "",
            messagingSenderId: "",
            appId: "",
          });
          Alert.alert("Berhasil", "Konfigurasi Firebase dihapus.");
        },
      },
    ]);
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
              const txSnap = await getDocs(collection(db, "transactions"));
              txSnap.forEach((doc) => batch.delete(doc.ref));
              const bSnap = await getDocs(collection(db, "budgets"));
              bSnap.forEach((doc) => batch.delete(doc.ref));
              const iSnap = await getDocs(collection(db, "incomes"));
              iSnap.forEach((doc) => batch.delete(doc.ref));
              batch.delete(doc(db, "main_cash", "balance"));
              await batch.commit();
              setIsResetting(false);
              Alert.alert("Berhasil", "Semua data telah direset.");
            } catch (e) {
              setIsResetting(false);
              Alert.alert("Gagal", e.message);
            }
          },
        },
      ],
    );
  };

  const handleOpenGuide = async () => {
    try {
      const supported = await Linking.canOpenURL(SETUP_GUIDE_URL);
      if (supported) await Linking.openURL(SETUP_GUIDE_URL);
      else Alert.alert("Error", "Tidak dapat membuka URL tersebut.");
    } catch (error) {
      Alert.alert("Error", "Gagal membuka panduan: " + error.message);
    }
  };

  // --- FUNGSI BARU: BUKA TRAKTEER ---
  const handleOpenTrakteer = async () => {
    try {
      const supported = await Linking.canOpenURL(TRAKTEER_URL);
      if (supported) await Linking.openURL(TRAKTEER_URL);
      else Alert.alert("Error", "Tidak dapat membuka URL Trakteer.");
    } catch (error) {
      Alert.alert("Error", "Gagal membuka Trakteer: " + error.message);
    }
  };

  return (
    <>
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
          Ubah tanggal ini jika kamu pindah kerja atau gajian di tanggal
          berbeda.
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
          Konfigurasi Firebase
        </Text>
        <Text style={styles.sub}>
          Masukkan konfigurasi Firebase milikmu sendiri.
        </Text>

        <TouchableOpacity style={styles.menuItem} onPress={handleOpenGuide}>
          <View style={[styles.menuIcon, { backgroundColor: "#E0F2FE" }]}>
            <Ionicons name="book" size={20} color="#0284C7" />
          </View>
          <Text style={[styles.menuText, { color: "#0284C7" }]}>
            Buka Panduan Setup Firebase
          </Text>
          <Ionicons name="open-outline" size={20} color="#0284C7" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => setShowFbForm(!showFbForm)}
        >
          <View style={styles.menuIcon}>
            <Ionicons name="cloud" size={20} color={colors.primary} />
          </View>
          <Text style={styles.menuText}>
            {showFbForm ? "Sembunyikan Form" : "Atur Firebase"}
          </Text>
          <Ionicons
            name={showFbForm ? "chevron-up" : "chevron-down"}
            size={20}
            color={colors.textMuted}
          />
        </TouchableOpacity>

        {showFbForm && (
          <View style={styles.card}>
            <Text style={styles.label}>API Key</Text>
            <TextInput
              style={styles.input}
              value={fbConfig.apiKey}
              onChangeText={(v) => setFbConfig({ ...fbConfig, apiKey: v })}
              placeholder="AIza..."
            />
            <Text style={styles.label}>Auth Domain</Text>
            <TextInput
              style={styles.input}
              value={fbConfig.authDomain}
              onChangeText={(v) => setFbConfig({ ...fbConfig, authDomain: v })}
              placeholder="project.firebaseapp.com"
            />
            <Text style={styles.label}>Project ID</Text>
            <TextInput
              style={styles.input}
              value={fbConfig.projectId}
              onChangeText={(v) => setFbConfig({ ...fbConfig, projectId: v })}
              placeholder="project-id"
            />
            <Text style={styles.label}>Storage Bucket</Text>
            <TextInput
              style={styles.input}
              value={fbConfig.storageBucket}
              onChangeText={(v) =>
                setFbConfig({ ...fbConfig, storageBucket: v })
              }
              placeholder="project.appspot.com"
            />
            <Text style={styles.label}>Messaging Sender ID</Text>
            <TextInput
              style={styles.input}
              value={fbConfig.messagingSenderId}
              onChangeText={(v) =>
                setFbConfig({ ...fbConfig, messagingSenderId: v })
              }
              placeholder="123456789"
            />
            <Text style={styles.label}>App ID</Text>
            <TextInput
              style={styles.input}
              value={fbConfig.appId}
              onChangeText={(v) => setFbConfig({ ...fbConfig, appId: v })}
              placeholder="1:123:web:abc"
            />

            <View style={styles.formRow}>
              <TouchableOpacity
                style={[styles.formBtn, styles.formBtnGhost]}
                onPress={handleClearFirebase}
              >
                <Text style={styles.formBtnGhostText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.formBtn}
                onPress={handleSaveFirebase}
              >
                <Text style={styles.formBtnText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* TOMBOL TRAKTEER */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
          Dukung Pengembang
        </Text>
        <TouchableOpacity style={styles.menuItem} onPress={handleOpenTrakteer}>
          <View style={[styles.menuIcon, { backgroundColor: "#FEF3C7" }]}>
            <Ionicons name="cafe" size={20} color="#D97706" />
          </View>
          <Text style={[styles.menuText, { color: "#D97706" }]}>
            Traktir Kopi via Trakteer
          </Text>
          <Ionicons name="open-outline" size={20} color="#D97706" />
        </TouchableOpacity>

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

      <LoadingModal visible={isResetting} message="Mereset semua data..." />
    </>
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
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 8,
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
  formRow: { flexDirection: "row", gap: 8, marginTop: spacing.lg },
  formBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: "center",
  },
  formBtnText: { color: "#fff", fontWeight: "700" },
  formBtnGhost: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  formBtnGhostText: { color: colors.text, fontWeight: "700" },
});
