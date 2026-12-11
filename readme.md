# Couple Management - Aplikasi Keuangan Rumah Tangga

Aplikasi pencatatan keuangan berbasis _mobile_ (Android/iOS) yang dirancang khusus untuk pasangan (Suami & Istri). Aplikasi ini memungkinkan sinkronisasi data secara _real-time_, pelacakan siklus gaji yang dinamis, visualisasi data, dan ekspor laporan ke Excel.

## Fitur Utama

- **Sinkronisasi Cloud (Firebase):** Data yang diinput oleh Suami akan langsung muncul di HP Istri (dan sebaliknya) secara _real-time_.
- **Siklus Gaji Dinamis:** Tanggal gajian (Suami/Istri) dapat diubah-ubah. Aplikasi otomatis mengelompokkan transaksi ke dalam siklus bulanan (misal: tgl 25 s/d 24).
- **Rolling Balance (Saldo Berjalan):** Sisa saldo dari bulan sebelumnya otomatis terakumulasi menjadi saldo awal di bulan berikutnya.
- **Manajemen Pos Anggaran:** Pengguna bisa menambah, mengedit, dan menghapus kategori pos anggaran langsung dari aplikasi.
- **Analitik & Grafik:** Laporan pengeluaran divisualisasikan dalam bentuk _Pie Chart_ (proporsi) dan _Bar Chart_ (tren waktu).
- **Export ke Excel:** Seluruh riwayat transaksi dapat diunduh dalam format `.xlsx`.
- **Multi-User Tagging:** Setiap transaksi dicatat berdasarkan siapa yang menginput (Suami/Istri).

## Teknologi yang Digunakan

- **Framework:** [React Native](https://reactnative.dev/) dengan [Expo](https://expo.dev/) (SDK 51)
- **Navigasi:** [React Navigation](https://reactnavigation.org/) (Bottom Tabs & Native Stack)
- **Database & Auth:** [Firebase](https://firebase.google.com/) (Firestore)
- **State Management:** React Context API (`UserContext`, `BudgetContext`, `SettingsContext`)
- **Grafik:** `react-native-chart-kit` & `react-native-svg`
- **Ekspor Data:** `xlsx` & `expo-file-system`
- **Tanggal:** `@react-native-community/datetimepicker`

## Cara Menjalankan Project (Untuk Developer)

Ikuti langkah-langkah berikut untuk menjalankan project ini di lingkungan lokal kamu:

### 1. Prasyarat

- Node.js (versi 18 atau lebih baru)
- Aplikasi **Expo Go** di HP (untuk _testing_)
- Akun Firebase

### 2. Clone Repository

git clone https://github.com/ChickenKatzu/couple-management-budget.git
cd couple-management-budget"

### 3. Install Dependensi
npm install
   atau
yarn install

### 4. Konfigurasi Firebase (PENTING)
Karena alasan keamanan, file konfigurasi Firebase tidak diunggah ke repository ini.
1. Buat project baru di Firebase Console.
2. Aktifkan Firestore Database (mulai dengan Test Mode).
3. Daftarkan aplikasi web (</>) untuk mendapatkan firebaseConfig.
4. Buat file baru di src/firebase.js dan masukkan konfigurasi kamu:
// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "API_KEY_KAMU",
  authDomain: "PROJECT_ID.firebaseapp.com",
  projectId: "PROJECT_ID",
  storageBucket: "PROJECT_ID.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

### 5. Jalankan Aplikasi
npx expo start --clear
Scan Qr Code ytang muncul  menggunakan aplikasi Expo Go di HP kamu.

## Struktur Folder
couple-management/
├── App.js                     # Entry point & Konfigurasi Navigasi
├── app.json                   # Konfigurasi Expo (Nama, Icon, Splash)
├── eas.json                   # Konfigurasi Build EAS
├── assets/                    # Gambar (Icon, Splash Screen)
└── src/
    ├── firebase.js            # Konfigurasi Firebase (Di-ignore oleh Git)
    ├── storage.js             # Fungsi CRUD ke Firebase Firestore
    ├── constants.js           # Data default & Logika Siklus
    ├── theme.js               # Palet warna & Format Rupiah
    ├── context/               # State Management Global
    ├── components/            # Komponen UI Reusable (Card, Picker, dll)
    └── screens/               # Halaman Aplikasi (Dashboard, Laporan, dll)

# Cara Build APK (Android)
Project ini menggunakan **EAS Build** untuk membuat file .apk.

## 1. Install EAS CLI secara global:
npm install -g eas-cli

## 2. Login ke akun Expo:
eas login

## 3. Konfigurasi build:
eas build:configure

## 4. Jalankan proses build
eas build -p android --profile preview
### Catatan
Pada saat build secara cloud ini akan memakan waktu banyakan karena masuk kedalam queue
dari sisi Expo dan akan memakan token monthly build. Jadi, sebaiknya sebelum melakukan 
cloud build. jalankan secara offline terlebih dahulu untuk menanggulangi kesalahan pada proses akhir. command **npx expo start --clear**