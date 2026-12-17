import React, { createContext, useContext, useState, useCallback } from "react";

const PrivacyContext = createContext();

export function PrivacyProvider({ children }) {
  const [isHidden, setIsHidden] = useState(false);
  const [isAdFree, setIsAdFree] = useState(false);

  const toggleHide = useCallback(() => {
    setIsHidden((prev) => !prev);
  }, []);

  const setAdFree = useCallback((value) => {
    setIsAdFree(value);
  }, []);

  return (
    <PrivacyContext.Provider
      value={{ isHidden, toggleHide, isAdFree, setAdFree }}
    >
      {children}
    </PrivacyContext.Provider>
  );
}

export const usePrivacy = () => useContext(PrivacyContext);
