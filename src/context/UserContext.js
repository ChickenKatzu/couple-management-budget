import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const UserContext = createContext();

export function UserProvider({ children }) {
  const [currentUser, setCurrentUser] = useState("Istri"); // default

  useEffect(() => {
    AsyncStorage.getItem("@current_user").then((v) => {
      if (v) setCurrentUser(v);
    });
  }, []);

  const switchUser = async (name) => {
    setCurrentUser(name);
    await AsyncStorage.setItem("@current_user", name);
  };

  return (
    <UserContext.Provider value={{ currentUser, switchUser }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
