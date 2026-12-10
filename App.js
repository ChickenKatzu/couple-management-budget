// App.js
import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "./src/theme";

// Contexts
import { UserProvider } from "./src/context/UserContext";
import { BudgetProvider } from "./src/context/BudgetContext";
import { SettingsProvider } from "./src/context/SettingsContext";

// Screens
import DashboardScreen from "./src/screens/DashboardScreen";
import AddTransactionScreen from "./src/screens/AddTransactionScreen";
import BudgetScreen from "./src/screens/BudgetScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import SalaryFlowScreen from "./src/screens/SalaryFlowScreen";
import ManageBudgetScreen from "./src/screens/ManageBudgetScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import ReportScreen from "./src/screens/ReportScreen"; // IMPORT BARU

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SettingsProvider>
      <UserProvider>
        <BudgetProvider>
          <NavigationContainer>
            <StatusBar style="light" />
            <Tab.Navigator
              screenOptions={({ route }) => ({
                headerStyle: { backgroundColor: colors.primary },
                headerTintColor: "#fff",
                headerTitleStyle: { fontWeight: "700" },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: { borderTopColor: colors.border },
                tabBarIcon: ({ color, size }) => {
                  let name = "home";
                  if (route.name === "Dashboard") name = "home";
                  else if (route.name === "Tambah") name = "add-circle";
                  else if (route.name === "Laporan")
                    name = "bar-chart"; // ICON BARU
                  else if (route.name === "Riwayat") name = "time";
                  else if (route.name === "Pengaturan") name = "settings";
                  return <Ionicons name={name} size={size} color={color} />;
                },
              })}
            >
              <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{ title: "Dashboard" }}
              />
              <Tab.Screen
                name="Tambah"
                component={AddTransactionScreen}
                options={{ title: "Tambah" }}
              />
              <Tab.Screen
                name="Laporan"
                component={ReportScreen}
                options={{ title: "Laporan" }}
              />
              <Tab.Screen
                name="Riwayat"
                component={HistoryScreen}
                options={{ title: "Riwayat" }}
              />

              {/* Menu Pengaturan digabung di sini */}
              <Tab.Screen
                name="Pengaturan"
                component={SettingsScreen}
                options={{ title: "Siklus Gaji" }}
              />

              {/* Menu yang jarang dipakai bisa di-comment atau dihapus dari tab bar 
                  agar tidak terlalu penuh, atau bisa dipindah ke dalam menu Pengaturan */}
              <Tab.Screen
                name="Pos"
                component={BudgetScreen}
                options={{ title: "Pos", tabBarButton: () => null }}
              />
              <Tab.Screen
                name="Kelola"
                component={ManageBudgetScreen}
                options={{ title: "Kelola", tabBarButton: () => null }}
              />
              <Tab.Screen
                name="Gaji"
                component={SalaryFlowScreen}
                options={{ title: "Alur", tabBarButton: () => null }}
              />
            </Tab.Navigator>
          </NavigationContainer>
        </BudgetProvider>
      </UserProvider>
    </SettingsProvider>
  );
}
