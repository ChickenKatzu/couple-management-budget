// src/constants.js
export const BUDGETS = [
  { key: "sewa", label: "Sewa rumah", target: 2300000 },
  { key: "orangtua", label: "Bantuan untuk orang tua", target: 1000000 },
  { key: "transport_suami", label: "Transport suami", target: 435000 },
  { key: "transport_istri", label: "Transport istri", target: 650000 },
  { key: "sembako", label: "Belanja bahan makanan/sembako", target: 1500000 },
  { key: "jajan", label: "Makan di luar/jajan bersama", target: 400000 },
  { key: "listrik", label: "Listrik dan air", target: 400000 },
  { key: "gas", label: "Gas LPG", target: 200000 },
  { key: "rumahtangga", label: "Kebutuhan rumah tangga", target: 350000 },
  {
    key: "kesehatan",
    label: "Kesehatan dan kebutuhan tak terduga",
    target: 350000,
  },
  { key: "pribadi_suami", label: "Uang pribadi suami", target: 1500000 },
  { key: "pribadi_istri", label: "Uang pribadi istri", target: 1500000 },
  { key: "tabungan", label: "Tabungan bersama", target: 1415000 },
];

export const INCOME_SOURCES = [
  { key: "gaji_istri", label: "Gaji Istri", target: 7000000 },
  { key: "gaji_suami", label: "Gaji Suami", target: 5000000 },
];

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

export function getPeriodKey(dateStr, tglGaji = 25) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  let monthIdx = d.getMonth();
  let year = d.getFullYear();
  if (d.getDate() < tglGaji) {
    monthIdx -= 1;
    if (monthIdx < 0) {
      monthIdx = 11;
      year -= 1;
    }
  }
  return `${bulan[monthIdx]} ${year}`;
}

export function buildPeriods(count = 24) {
  const periods = [];
  const now = new Date();
  for (let i = -12; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const label = `${bulan[d.getMonth()]} ${d.getFullYear()}`;
    periods.push({ key: label, label });
  }
  return periods.reverse();
}
