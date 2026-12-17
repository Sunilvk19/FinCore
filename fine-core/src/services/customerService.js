import api from "../api/axios";

// Routes go through the gateway: /customers/** -> customer-service /api/v1/customers/**

export const getMyProfile = async () => (await api.get("/customers/me")).data.data;

export const createMyProfile = async (payload) => (await api.post("/customers/me", payload)).data.data;

export const updateMyProfile = async (payload) => (await api.put("/customers/me", payload)).data.data;

// ADMIN only. Returns a Spring Page: { content, totalPages, totalElements, number, size }
export const getAllCustomers = async ({ page = 0, size = 10, sort = "id,asc" } = {}) =>
  (await api.get("/customers", { params: { page, size, sort } })).data.data;

export const getCustomerById = async (id) => (await api.get(`/customers/${id}`)).data.data;
