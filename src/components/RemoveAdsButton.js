// src/components/RemoveAdsButton.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useIAP } from "expo-iap";
import { colors, spacing, radius } from "../theme";
import { usePrivacy } from "../context/PrivacyContext";

const PRODUCT_ID = "remove_ads";

export default function RemoveAdsButton() {
  const { isAdFree, setAdFree } = usePrivacy();
  const [isPurchasing, setIsPurchasing] = useState(false);

  const {
    connected,
    fetchProducts,
    requestPurchase,
    finishTransaction,
    availablePurchases,
  } = useIAP({
    onPurchaseSuccess: async (purchase) => {
      setAdFree(true);
      setIsPurchasing(false);
      await finishTransaction({ purchase, isConsumable: false });
      Alert.alert("Berhasil", "Iklan telah dihilangkan! Terima kasih.");
    },
    onPurchaseError: (error) => {
      setIsPurchasing(false);
      if (error.code !== "USER_CANCELLED") {
        Alert.alert("Gagal", "Pembelian gagal: " + error.message);
      }
    },
  });

  useEffect(() => {
    if (connected) {
      fetchProducts({ skus: [PRODUCT_ID], type: "in-app" });
    }
  }, [connected, fetchProducts]);

  useEffect(() => {
    if (availablePurchases && availablePurchases.length > 0) {
      const hasPurchased = availablePurchases.some(
        (p) => p.productId === PRODUCT_ID,
      );
      if (hasPurchased) setAdFree(true);
    }
  }, [availablePurchases, setAdFree]);

  const handlePurchase = async () => {
    if (!connected) {
      return Alert.alert(
        "Error",
        "Tidak terhubung ke Google Play. Pastikan kamu menggunakan development build.",
      );
    }
    setIsPurchasing(true);
    try {
      await requestPurchase({
        request: { apple: { sku: PRODUCT_ID }, google: { skus: [PRODUCT_ID] } },
        type: "in-app",
      });
    } catch (error) {
      setIsPurchasing(false);
      console.error("Purchase error:", error);
    }
  };

  if (isAdFree) {
    return (
      <View style={styles.container}>
        <Ionicons name="checkmark-circle" size={24} color={colors.income} />
        <Text style={styles.adFreeText}>Iklan Sudah Dihilangkan</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handlePurchase}
      disabled={isPurchasing || !connected}
    >
      {isPurchasing ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          <Ionicons name="cart" size={20} color="#fff" />
          <Text style={styles.buttonText}>Hapus Iklan - Rp 18.000</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  adFreeText: { fontSize: 14, fontWeight: "700", color: colors.income },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  buttonText: { color: "#fff", fontSize: 14, fontWeight: "700" },
});
