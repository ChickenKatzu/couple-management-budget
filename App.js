// App.js
import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "./src/theme";

// Contexts
import { UserProvider } from "./src/context/UserContext";
import { BudgetProvider } from "./src/context/BudgetContext";
import { SettingsProvider } from "./src/context/SettingsContext";

// Screens
import DashboardScreen from "./src/screens/DashboardScreen";
import AddTransactionScreen from "./src/screens/AddTransactionScreen";
import ReportScreen from "./src/screens/ReportScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import PosDetailScreen from "./src/screens/PosDetailScreen"; // IMPORT HALAMAN BARU

import SettingsScreen from "./src/screens/SettingsScreen";
import BudgetScreen from "./src/screens/BudgetScreen";
import ManageBudgetScreen from "./src/screens/ManageBudgetScreen";
import SalaryFlowScreen from "./src/screens/SalaryFlowScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Stack untuk Dashboard agar bisa masuk ke Detail Pos
function DashboardStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen
        name="DashboardMain"
        component={DashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PosDetail"
        component={PosDetailScreen}
        options={{ title: "Detail Pos" }}
      />
    </Stack.Navigator>
  );
}

// Stack untuk Pengaturan
function SettingsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen
        name="MenuPengaturan"
        component={SettingsScreen}
        options={{ title: "Pengaturan" }}
      />
      <Stack.Screen
        name="PosAnggaran"
        component={BudgetScreen}
        options={{ title: "Pos Anggaran" }}
      />
      <Stack.Screen
        name="KelolaPos"
        component={ManageBudgetScreen}
        options={{ title: "Kelola Pos" }}
      />
      <Stack.Screen
        name="AlurGaji"
        component={SalaryFlowScreen}
        options={{ title: "Alur Gaji" }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <UserProvider>
        <BudgetProvider>
          <NavigationContainer>
            <StatusBar style="light" />
            <Tab.Navigator
              screenOptions={({ route }) => ({
                headerShown: false, // Sembunyikan header Tab utama, karena Stack sudah punya
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: { borderTopColor: colors.border },
                tabBarLabelStyle: { fontSize: 10, marginBottom: 4 },
                tabBarIcon: ({ color, size }) => {
                  let name = "home";
                  if (route.name === "Dashboard") name = "home";
                  else if (route.name === "Tambah") name = "add-circle";
                  else if (route.name === "Laporan") name = "bar-chart";
                  else if (route.name === "Riwayat") name = "time";
                  else if (route.name === "Pengaturan") name = "settings";
                  return <Ionicons name={name} size={size} color={color} />;
                },
              })}
            >
              <Tab.Screen
                name="Dashboard"
                component={DashboardStack}
                options={{ title: "Home" }}
              />
              <Tab.Screen
                name="Tambah"
                component={AddTransactionScreen}
                options={{
                  title: "Tambah",
                  headerShown: true,
                  headerStyle: { backgroundColor: colors.primary },
                  headerTintColor: "#fff",
                }}
              />
              <Tab.Screen
                name="Laporan"
                component={ReportScreen}
                options={{
                  title: "Laporan",
                  headerShown: true,
                  headerStyle: { backgroundColor: colors.primary },
                  headerTintColor: "#fff",
                }}
              />
              <Tab.Screen
                name="Riwayat"
                component={HistoryScreen}
                options={{
                  title: "Riwayat",
                  headerShown: true,
                  headerStyle: { backgroundColor: colors.primary },
                  headerTintColor: "#fff",
                }}
              />
              <Tab.Screen
                name="Pengaturan"
                component={SettingsStack}
                options={{ title: "Pengaturan" }}
              />
            </Tab.Navigator>
          </NavigationContainer>
        </BudgetProvider>
      </UserProvider>
    </SettingsProvider>
  );
}
