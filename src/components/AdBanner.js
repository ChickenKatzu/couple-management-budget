import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import {
  BannerAd,
  BannerAdSize,
  TestIds,
} from "react-native-google-mobile-ads";
import { usePrivacy } from "../context/PrivacyContext";

// Ganti dengan Ad Unit ID milikmu setelah daftar AdMob
// Untuk development, gunakan TestIds.ADAPTIVE_BANNER
const AD_UNIT_ID = TestIds.ADAPTIVE_BANNER;

export default function AdBanner() {
  const { isAdFree } = usePrivacy();

  // Jika user sudah beli "Hapus Iklan", jangan tampilkan banner
  if (isAdFree) return null;

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={AD_UNIT_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true, // Sesuaikan dengan kebijakan privasi
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
});
