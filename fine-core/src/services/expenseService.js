import api from "../api/axios";

// /expenses/** -> expense-service /api/v1/expenses/**

const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined));

export const createTransaction = async (payload) => (await api.post("/expenses", payload)).data.data;

export const updateTransaction = async (id, payload) => (await api.put(`/expenses/${id}`, payload)).data.data;

export const deleteTransaction = async (id) => (await api.delete(`/expenses/${id}`)).data;

export const getTransaction = async (id) => (await api.get(`/expenses/${id}`)).data.data;

/**
 * Filtered + paginated list (GET /expenses).
 * Backend only applies the date filter when BOTH startDate and endDate are sent.
 */

export const getTransactions = async ({ type, category, startDate, endDate, page = 0, size = 10, sort = "transactionDate,desc",} = {}) => {

  const params = clean({ type, category, page, size, sort });
  if (startDate && endDate) {
    Object.assign(params, { startDate, endDate });
  }
  const response = ( await api.get("/expenses", { params })).data.data;

  // Convert backend response into a consistent frontend structure.
  return {
    content: response.content ?? [],
    number: response.page?.number ?? 0,
    size: response.page?.size ?? size,
    totalElements: response.page?.totalElements ?? 0,
    totalPages: response.page?.totalPages ?? 0,
  };
};


/** Total EXPENSE amount for a category in a date range (GET /expenses/summary). All params required. */
export const getCategoryTotal = async ({ category, startDate, endDate }) =>
  Number((await api.get("/expenses/summary", { params: { category, startDate, endDate } })).data.data ?? 0);
