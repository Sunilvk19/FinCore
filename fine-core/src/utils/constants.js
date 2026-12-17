// Mirrors the backend enums.
export const ROLES = { CUSTOMER: "CUSTOMER", ADMIN: "ADMIN", BANK_OFFICER: "BANK_OFFICER" };
export const TRANSACTION_TYPES = ["EXPENSE", "INCOME"];
export const BUDGET_PERIODS = ["WEEKLY", "MONTHLY", "YEARLY", "CUSTOM"];

// Suggestions only – the backend accepts any non-blank category.
export const CATEGORIES = [
  "FOOD", "TRANSPORT", "RENT", "UTILITIES", "SHOPPING", "HEALTH",
  "ENTERTAINMENT", "EDUCATION", "TRAVEL", "SALARY", "INVESTMENT", "OTHER",
];
export const PAYMENT_METHODS = ["CASH", "UPI", "CARD", "NET_BANKING", "OTHER"];
export const CURRENCIES = ["INR", "USD", "EUR", "GBP"];
export const DEFAULT_CURRENCY = "INR";
