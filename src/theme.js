export const colors = {
  primary: "#0F766E",
  primaryLight: "#14B8A6",
  bg: "#F8FAFC",
  card: "#FFFFFF",
  text: "#0F172A",
  textMuted: "#64748B",
  border: "#E2E8F0",
  income: "#16A34A",
  expense: "#DC2626",
  saving: "#2563EB",
  warning: "#F59E0B",
  danger: "#DC2626",
  safe: "#16A34A",
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 24 };

export const formatRp = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

export const formatRpPrivacy = (n, isHidden) => {
  if (isHidden) return "Rp ••••••";
  return formatRp(n);
};
