export const formatMoney = (amount, currency = "INR") => {
  const value = Number(amount ?? 0);
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
};

// Backend sends LocalDate as "yyyy-MM-dd". Parse manually to avoid UTC day shifts.
export const formatDate = (iso) => {
  if (!iso) return "—";
  const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

export const toISODate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const todayISO = () => toISODate(new Date());

export const monthRange = (ref = new Date()) => ({
  startDate: toISODate(new Date(ref.getFullYear(), ref.getMonth(), 1)),
  endDate: toISODate(new Date(ref.getFullYear(), ref.getMonth() + 1, 0)),
});

export const periodRange = (period, ref = new Date()) => {
  if (period === "WEEKLY") {
    const start = new Date(ref);
    start.setDate(ref.getDate() - ((ref.getDay() + 6) % 7)); // Monday
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { startDate: toISODate(start), endDate: toISODate(end) };
  }
  if (period === "YEARLY") {
    return {
      startDate: toISODate(new Date(ref.getFullYear(), 0, 1)),
      endDate: toISODate(new Date(ref.getFullYear(), 11, 31)),
    };
  }
  return monthRange(ref);
};

// The backend upper-cases categories when filtering / summing, so always store them upper-case.
export const normalizeCategory = (value) => String(value ?? "").trim().toUpperCase();

export const titleCase = (value) =>
  String(value ?? "").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
