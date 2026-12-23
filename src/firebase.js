// src/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FIREBASE_CONFIG_KEY = "@firebase_config";

let app = null;
let db = null;
let auth = null;

export function initializeFirebase(config) {
  if (getApps().length > 0) {
    app = getApp();
    db = getFirestore(app);
    return { app, db };
  }

  app = initializeApp(config);
  db = getFirestore(app);

  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
  } catch (e) {
    // Auth mungkin sudah diinisialisasi
  }

  return { app, db };
}

export async function getSavedFirebaseConfig() {
  try {
    const saved = await AsyncStorage.getItem(FIREBASE_CONFIG_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    return null;
  }
}

export async function saveFirebaseConfig(config) {
  await AsyncStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
}

export async function clearFirebaseConfig() {
  await AsyncStorage.removeItem(FIREBASE_CONFIG_KEY);
}

export { db, auth };

export async function ensureFirebaseInitialized() {
  if (getApps().length > 0) {
    app = getApp();
    db = getFirestore(app);
    return true;
  }

  if (process.env.FIREBASE_CONFIG_JSON) {
    const config = JSON.parse(process.env.FIREBASE_CONFIG_JSON);
    initializeFirebase(config);
    return true;
  }

  const savedConfig = await getSavedFirebaseConfig();
  if (savedConfig) {
    initializeFirebase(savedConfig);
    return true;
  }

  return false;
}
