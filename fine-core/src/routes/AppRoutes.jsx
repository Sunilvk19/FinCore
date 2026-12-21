import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProtectedLayout from "../layouts/ProtectedLayout";
import { ROLES } from "../utils/constants";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/dashboard/Dashboard";
import Transactions from "../pages/transactions/Transactions";
import Budgets from "../pages/budgets/Budgets";
import Profile from "../pages/profile/Profile";
import AdminCustomers from "../pages/admin/AdminCustomers";
import CanIAfford from "../pages/afford/CanIAfford";

const Home = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === ROLES.ADMIN ? "/admin/customers" : "/dashboard"} replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    {/* Customer (and bank officer) area */}
    <Route element={<ProtectedLayout roles={[ROLES.CUSTOMER, ROLES.BANK_OFFICER]} />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/transactions" element={<Transactions />} />
      <Route path="/budgets" element={<Budgets />} />
      <Route path="/afford" element={<CanIAfford />} />
      <Route path="/profile" element={<Profile />} />
    </Route>

    {/* Admin area */}
    <Route element={<ProtectedLayout roles={[ROLES.ADMIN]} />}>
      <Route path="/admin/customers" element={<AdminCustomers />} />
    </Route>

    <Route path="*" element={<Home />} />
  </Routes>
);

export default AppRoutes;
