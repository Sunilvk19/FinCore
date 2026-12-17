
import { getBudgetOverview } from "../services/budgetService";
import { todayISO } from "./format";

/** Loads budget details and calculated spending from Budget Service. */
export const loadBudgetsWithSpending = async () => {
  const overview = await getBudgetOverview();

  return overview.map((budget) => ({
    ...budget,
    // Adapt backend DTO names to the existing React component.
    id: budget.budgetId,
    amountLimit: budget.budgetLimit,
  }));
};

export const budgetState = (budget) => {
  const today = todayISO();

  if (today < budget.startDate) {
    return { label: "Upcoming", tone: "blue" };
  }

  if (today > budget.endDate) {
    return { label: "Ended", tone: "slate" };
  }

  return { label: "Active", tone: "green" };
};
