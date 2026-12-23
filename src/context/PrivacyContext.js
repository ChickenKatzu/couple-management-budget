// src/context/PrivacyContext.js
import React, { createContext, useContext, useState, useCallback } from "react";

const PrivacyContext = createContext();

export function PrivacyProvider({ children }) {
  const [isHidden, setIsHidden] = useState(false);

  const toggleHide = useCallback(() => {
    setIsHidden((prev) => !prev);
  }, []);

  return (
    <PrivacyContext.Provider value={{ isHidden, toggleHide }}>
      {children}
    </PrivacyContext.Provider>
  );
}

export const usePrivacy = () => useContext(PrivacyContext);
