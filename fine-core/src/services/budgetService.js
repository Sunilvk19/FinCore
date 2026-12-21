import api from "../api/axios";

// /budgets/** -> budget-service /** (gateway strips the /budgets prefix)

// GET /budgets currently answers with HTTP 302 (HttpStatus.FOUND) instead of 200, which axios
// would reject by default. Accept both so the app works before and after the backend is fixed.
const okOr302 = (status) => (status >= 200 && status < 300) || status === 302;

export const getBudgets = async () => (await api.get("/budgets", { validateStatus: okOr302 })).data.data ?? [];

export const getBudget = async (id) => (await api.get(`/budgets/${id}`)).data.data;

export const createBudget = async (payload) => (await api.post("/budgets", payload)).data.data;

export const updateBudget = async (id, payload) => (await api.patch(`/budgets/${id}`, payload)).data.data;

export const deleteBudget = async (id) => (await api.delete(`/budgets/${id}`)).data;

export const getBudgetOverview = async () =>
    (await api.get("/budgets/overview")).data.data ?? [];

export const checkAffordability = async (payload) => 
(await api.post("/budgets/affordability", payload)).data.data;