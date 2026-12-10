// src/constants.js

export const BUDGETS = [
  {
    key: "sewa",
    label: "Sewa rumah",
    budget: 2300000,
    source: "Gaji Istri (Tgl 25)",
    note: "Dibayar tgl 1; termasuk internet",
  },
  {
    key: "orangtua",
    label: "Bantuan untuk orang tua",
    budget: 1000000,
    source: "Gaji Istri (Tgl 25)",
    note: "Transfer rutin bulanan",
  },
  {
    key: "transport_suami",
    label: "Transport suami",
    budget: 435000,
    source: "Gaji Suami (Tgl 5)",
    note: "Rata-rata Rp100rb/mgg",
  },
  {
    key: "transport_istri",
    label: "Transport istri",
    budget: 650000,
    source: "Gaji Istri (Tgl 25)",
    note: "Rata-rata Rp150rb/mgg",
  },
  {
    key: "sembako",
    label: "Belanja bahan makanan/sembako",
    budget: 1500000,
    source: "Gaji Istri (700k) & Suami (800k)",
    note: "Tahap 1 tgl 25, Tahap 2 tgl 5",
  },
  {
    key: "jajan",
    label: "Makan di luar/jajan bersama",
    budget: 400000,
    source: "Gaji Suami (Tgl 5)",
    note: "Alokasi rekreasi/kuliner",
  },
  {
    key: "listrik",
    label: "Listrik dan air",
    budget: 400000,
    source: "Gaji Suami (Tgl 5)",
    note: "Estimasi; evaluasi 2-3 bulan",
  },
  {
    key: "gas",
    label: "Gas LPG",
    budget: 200000,
    source: "Gaji Suami (Tgl 5)",
    note: "Kebutuhan dapur",
  },
  {
    key: "rumahtangga",
    label: "Kebutuhan rumah tangga",
    budget: 350000,
    source: "Gaji Suami (Tgl 5)",
    note: "Sabun, perlengkapan kebersihan",
  },
  {
    key: "kesehatan",
    label: "Kesehatan dan kebutuhan tak terduga",
    budget: 350000,
    source: "Gaji Suami (Tgl 5)",
    note: "Sisa tak terpakai -> tabungan",
  },
  {
    key: "pribadi_suami",
    label: "Uang pribadi suami",
    budget: 1500000,
    source: "Gaji Suami (Tgl 5)",
    note: "Hak pribadi suami",
  },
  {
    key: "pribadi_istri",
    label: "Uang pribadi istri",
    budget: 1500000,
    source: "Gaji Istri (Tgl 25)",
    note: "Hak pribadi istri",
  },
  {
    key: "tabungan",
    label: "Tabungan bersama",
    budget: 1415000,
    source: "Gaji Istri (850k) & Suami (565k)",
    note: "Prioritas dana darurat",
  },
];

export const INCOME_SOURCES = [
  {
    key: "gaji_istri",
    label: "Gaji Istri",
    budget: 7000000,
    schedule: "Tanggal 25",
  },
  {
    key: "gaji_suami",
    label: "Gaji Suami",
    budget: 5000000,
    schedule: "Tanggal 5",
  },
];

export const TOTAL_BUDGET = BUDGETS.reduce((s, b) => s + b.budget, 0);
export const TOTAL_INCOME = INCOME_SOURCES.reduce((s, i) => s + i.budget, 0);

const bulan = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

// FUNGSI DINAMIS: Menentukan masuk siklus bulan apa berdasarkan tanggal transaksi dan tanggal gajian
export function getPeriodKey(dateStr, tglGaji = 25) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  let monthIdx = d.getMonth();
  let year = d.getFullYear();

  // Jika tanggal transaksi belum mencapai tanggal gajian, masuk siklus bulan lalu
  if (d.getDate() < tglGaji) {
    monthIdx -= 1;
    if (monthIdx < 0) {
      monthIdx = 11;
      year -= 1;
    }
  }
  return `${bulan[monthIdx]} ${year}`;
}

// Fungsi untuk membuat list filter bulan (dari 1 tahun lalu sampai 1 tahun ke depan)
export function buildPeriods(count = 24) {
  const periods = [];
  const now = new Date();
  for (let i = -12; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const label = `${bulan[d.getMonth()]} ${d.getFullYear()}`;
    periods.push({ key: label, label });
  }
  return periods.reverse(); // Urutkan dari yang paling baru
}
