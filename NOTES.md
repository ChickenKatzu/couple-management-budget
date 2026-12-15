📌 Rencana Masa Depan (Roadmap / Notes)

🟢 Tahap 1: Export/Import Database Lokal (Antisipasi Offline)
Tujuan: Menyimpan seluruh data (Transaksi, Kantong, Pengaturan) ke file .json.

Fitur: Tombol "Backup ke File" dan "Restore dari File" di Pengaturan.

Status: Belum dimulai.

🟡 Tahap 2: Login Google (Opsional) & Backup ke Google Drive
Tujuan: Sinkronisasi tanpa bergantung pada Firebase, menggunakan akun Google.

Fitur: Login Google, file backup .json otomatis terunggah ke Drive, restore dari Drive.

Status: Belum dimulai.

🔴 Tahap 3: Dinamisasi Firebase (Tanpa Hardcode)
Tujuan: Pengguna bisa memasukkan konfigurasi Firebase sendiri dari dalam aplikasi.

Fitur: Form input apiKey, projectId, dll di Pengaturan. Konfigurasi disimpan di AsyncStorage.

Status: Belum dimulai.

🔄 Tahap 4: Build Lokal (Offline)
Tujuan: Melepas ketergantungan dari Cloud Build Expo jika kuota habis.

Catatan: Laptop (i5 Ultra 125H, 24GB RAM) sudah mumpuni. Perlu setup Android Studio, JDK, dan Gradle.

Status: Belum dimulai.

🧹 Tahap 5: Penyempurnaan UI/UX & Fitur Tambahan
Notifikasi/Alert jika saldo Kantong negatif.

Auto-Alokasi Gaji (shortcut untuk membagi gaji ke semua Kantong sesuai target).

Dark Mode (opsional).

Filter Periode di Laporan (sudah ada, tapi bisa ditambahkan grafik tren per bulan).

Menu "Reset Data" (sudah ada di Pengaturan).

Pull-to-Refresh di semua layar (sudah ada di Dashboard, Riwayat, Laporan).