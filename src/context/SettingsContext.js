// src/context/SettingsContext.js
import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SettingsContext = createContext();

export function SettingsProvider({ children }) {
  const [tglGajiIstri, setTglGajiIstri] = useState(25);
  const [tglGajiSuami, setTglGajiSuami] = useState(5);

  useEffect(() => {
    AsyncStorage.multiGet(["@tgl_istri", "@tgl_suami"]).then((vals) => {
      if (vals[0][1]) setTglGajiIstri(Number(vals[0][1]));
      if (vals[1][1]) setTglGajiSuami(Number(vals[1][1]));
    });
  }, []);

  const saveSettings = async (istri, suami) => {
    setTglGajiIstri(istri);
    setTglGajiSuami(suami);
    await AsyncStorage.multiSet([
      ["@tgl_istri", String(istri)],
      ["@tgl_suami", String(suami)],
    ]);
  };

  return (
    <SettingsContext.Provider
      value={{ tglGajiIstri, tglGajiSuami, saveSettings }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
