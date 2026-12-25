// src/components/ProgressBar.js
import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius } from "../theme";

// Fungsi interpolasi warna antara dua hex
function lerpColor(a, b, t) {
  const ah = a.replace("#", "");
  const bh = b.replace("#", "");
  const ar = parseInt(ah.substring(0, 2), 16);
  const ag = parseInt(ah.substring(2, 4), 16);
  const ab = parseInt(ah.substring(4, 6), 16);
  const br = parseInt(bh.substring(0, 2), 16);
  const bg = parseInt(bh.substring(2, 4), 16);
  const bb = parseInt(bh.substring(4, 6), 16);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export default function ProgressBar({ percent }) {
  const pct = Math.max(percent, 0);
  const clamped = Math.min(pct, 1); // lebar fill maks 100%

  // Tentukan warna berdasarkan persentase
  let gradient;

  if (pct <= 0.05) {
    // 0-5%: merah pekat menyala
    gradient = ["#B91C1C", "#DC2626"];
  } else if (pct < 0.85) {
    // 5%-85%: gradasi merah → oranye → kuning → hijau
    // Bagi menjadi 3 segmen: 5-30 (merah→oranye), 30-60 (oranye→kuning), 60-85 (kuning→hijau)
    const t = (pct - 0.05) / 0.8; // 0..1
    let c1, c2;
    if (t < 0.33) {
      // merah ke oranye
      const tt = t / 0.33;
      c1 = lerpColor("#DC2626", "#F59E0B", tt);
      c2 = lerpColor("#DC2626", "#F59E0B", Math.min(tt + 0.1, 1));
    } else if (t < 0.66) {
      // oranye ke kuning
      const tt = (t - 0.33) / 0.33;
      c1 = lerpColor("#F59E0B", "#FACC15", tt);
      c2 = lerpColor("#F59E0B", "#FACC15", Math.min(tt + 0.1, 1));
    } else {
      // kuning ke hijau
      const tt = (t - 0.66) / 0.34;
      c1 = lerpColor("#FACC15", "#16A34A", tt);
      c2 = lerpColor("#FACC15", "#16A34A", Math.min(tt + 0.1, 1));
    }
    gradient = [c1, c2];
  } else if (pct <= 1) {
    // 85%-100%: hijau penuh
    gradient = ["#16A34A", "#16A34A"];
  } else {
    // >100%: gradasi hijau → biru, semakin besar semakin gelap birunya
    const overAmount = pct - 1; // 0..∞
    const blueIntensity = Math.min(overAmount, 1); // 0..1
    const c1 = "#16A34A";
    const c2 = lerpColor("#16A34A", "#1E3A8A", blueIntensity); // biru tua
    gradient = [c1, c2];
  }

  return (
    <View style={styles.track}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.fill, { width: `${clamped * 100}%` }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: radius.sm,
    overflow: "hidden",
    marginTop: 6,
  },
  fill: {
    height: "100%",
    borderRadius: radius.sm,
  },
});
