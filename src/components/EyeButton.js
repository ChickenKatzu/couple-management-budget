// src/components/EyeButton.js
import React, { useRef } from "react";
import { TouchableOpacity, Animated, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import { usePrivacy } from "../context/PrivacyContext";

export default function EyeButton({ size = 24, color = "#fff" }) {
  const { isHidden, toggleHide } = usePrivacy();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    // Animasi "kedip" saat ditekan
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.7,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    toggleHide();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={styles.container}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Ionicons
          name={isHidden ? "eye-off" : "eye"}
          size={size}
          color={color}
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 6,
  },
});
