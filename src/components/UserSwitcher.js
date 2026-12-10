import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useUser } from "../context/UserContext";
import { colors, radius, spacing } from "../theme";

export default function UserSwitcher() {
  const { currentUser, switchUser } = useUser();
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Input sebagai:</Text>
      <View style={styles.row}>
        {["Suami", "Istri"].map((u) => (
          <TouchableOpacity
            key={u}
            onPress={() => switchUser(u)}
            style={[styles.btn, currentUser === u && styles.btnActive]}
          >
            <Text
              style={[
                styles.btnText,
                currentUser === u && styles.btnTextActive,
              ]}
            >
              {u === "Suami" ? "👨 Suami" : "👩 Istri"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: "600",
    marginBottom: 6,
  },
  row: { flexDirection: "row", gap: 8 },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  btnText: { fontSize: 13, fontWeight: "600", color: colors.text },
  btnTextActive: { color: "#fff" },
});
