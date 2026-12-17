import api from "../api/axios";

// POST /auth/register  { email, password, confirmPassword } -> { token, userResponse: { id, email, role } }
export const registerUser = async ({ email, password, confirmPassword }) => {
  const { data } = await api.post("/auth/register", { email, password, confirmPassword });
  return data.data;
};

// POST /auth/login  { email, password } -> { token, userResponse }
export const loginUser = async ({ email, password }) => {
  const { data } = await api.post("/auth/login", { email, password });
  return data.data;
};
