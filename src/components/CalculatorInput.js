// src/components/CalculatorInput.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius, formatRp } from "../theme";

export default function CalculatorInput({ value, onApply }) {
  const [open, setOpen] = useState(false);
  const [display, setDisplay] = useState("0");
  const [calculation, setCalculation] = useState("");

  const [prevValue, setPrevValue] = useState(null);
  const [operator, setOperator] = useState(null);

  // State untuk menyimpan hasil live calculation
  const [liveResult, setLiveResult] = useState(0);

  // Fungsi untuk menghitung secara live setiap kali display atau operator berubah
  useEffect(() => {
    const current = Number(display);
    if (operator && prevValue !== null) {
      setLiveResult(calculateResult(prevValue, current, operator));
    } else {
      setLiveResult(current);
    }
  }, [display, operator, prevValue]);

  const handleNumber = (num) => {
    if (display === "0" || display === "Error") {
      setDisplay(num);
    } else {
      setDisplay(display + num);
    }
  };

  const handleBackspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay("0");
    }
  };

  const handleClear = () => {
    setDisplay("0");
    setCalculation("");
    setOperator(null);
    setPrevValue(null);
    setLiveResult(0);
  };

  const handleOperator = (op) => {
    const current = Number(display);

    if (operator && prevValue !== null) {
      const result = calculateResult(prevValue, current, operator);
      setPrevValue(result);
      setDisplay(String(result));
      setCalculation(`${result} ${op}`);
    } else {
      setPrevValue(current);
      setCalculation(`${display} ${op}`);
    }

    setOperator(op);
    setDisplay("0");
  };

  const calculateResult = (prev, current, op) => {
    if (op === "+") return prev + current;
    if (op === "-") return prev - current;
    if (op === "x") return prev * current;
    if (op === "/") return current !== 0 ? prev / current : "Error";
    return current;
  };

  const handleEqual = () => {
    if (!operator || prevValue === null) return;
    const current = Number(display);
    const result = calculateResult(prevValue, current, operator);
    setDisplay(String(result));
    setCalculation(`${prevValue} ${operator} ${current} =`);
    setOperator(null);
    setPrevValue(null);
  };

  const handleApply = () => {
    // Gunakan liveResult, bukan display
    const finalAmount = Number(liveResult);
    if (!isNaN(finalAmount) && finalAmount > 0) {
      onApply(finalAmount);
      setOpen(false);
      handleClear();
    } else {
      Alert.alert("Peringatan", "Nominal tidak valid atau 0");
    }
  };

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setOpen(true)}>
        <Text style={value ? styles.triggerText : styles.placeholder}>
          {value ? formatRp(value) : "0"}
        </Text>
        <Ionicons name="calculator-outline" size={20} color={colors.primary} />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>Kalkulator</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.displayContainer}>
              <Text style={styles.calcText}>{calculation}</Text>
              <Text style={styles.displayText}>{formatRp(display)}</Text>
            </View>

            <View style={styles.buttonsContainer}>
              <View style={styles.row}>
                <Btn label="C" onPress={handleClear} color={colors.danger} />
                <Btn
                  label="⌫"
                  onPress={handleBackspace}
                  color={colors.warning}
                />
                <View style={{ flex: 1 }} />
                <Btn
                  label="÷"
                  onPress={() => handleOperator("/")}
                  color={colors.primary}
                />
              </View>
              <View style={styles.row}>
                <Btn label="7" onPress={() => handleNumber("7")} />
                <Btn label="8" onPress={() => handleNumber("8")} />
                <Btn label="9" onPress={() => handleNumber("9")} />
                <Btn
                  label="×"
                  onPress={() => handleOperator("x")}
                  color={colors.primary}
                />
              </View>
              <View style={styles.row}>
                <Btn label="4" onPress={() => handleNumber("4")} />
                <Btn label="5" onPress={() => handleNumber("5")} />
                <Btn label="6" onPress={() => handleNumber("6")} />
                <Btn
                  label="-"
                  onPress={() => handleOperator("-")}
                  color={colors.primary}
                />
              </View>
              <View style={styles.row}>
                <Btn label="1" onPress={() => handleNumber("1")} />
                <Btn label="2" onPress={() => handleNumber("2")} />
                <Btn label="3" onPress={() => handleNumber("3")} />
                <Btn
                  label="+"
                  onPress={() => handleOperator("+")}
                  color={colors.primary}
                />
              </View>
              <View style={styles.row}>
                <Btn label="0" onPress={() => handleNumber("0")} flex={1} />
                <Btn label="000" onPress={() => handleNumber("000")} flex={1} />
                <Btn label="=" onPress={handleEqual} color={colors.income} />
              </View>
            </View>

            {/* TOMBOL INI SEKARANG MENGGUNAKAN liveResult */}
            <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
              <Text style={styles.applyText}>
                Gunakan Hasil: {formatRp(liveResult)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

// Komponen Tombol Kecil
function Btn({ label, onPress, color, flex = 1 }) {
  return (
    <TouchableOpacity
      style={[styles.btn, { flex }, color && { backgroundColor: color + "20" }]}
      onPress={onPress}
    >
      <Text style={[styles.btnText, color && { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  triggerText: { fontSize: 16, color: colors.text, fontWeight: "600" },
  placeholder: { fontSize: 16, color: colors.textMuted },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  title: { fontSize: 16, fontWeight: "800", color: colors.text },
  displayContainer: {
    alignItems: "flex-end",
    marginBottom: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
  },
  calcText: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 4,
    minHeight: 20,
  },
  displayText: { fontSize: 32, fontWeight: "800", color: colors.text },
  buttonsContainer: { gap: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  btn: {
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnText: { fontSize: 20, fontWeight: "700", color: colors.text },
  applyBtn: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: "center",
  },
  applyText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
