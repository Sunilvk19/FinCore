import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Button, Field, Input } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { loginUser } from "../../services/authService";
import { getErrorMessage } from "../../utils/errors";
import { ROLES } from "../../utils/constants";
import AuthShell from "./AuthShell";

const Login = () => {
  const { signIn, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user.role === ROLES.ADMIN ? "/admin/customers" : "/dashboard"} replace />;
  }

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const auth = await loginUser({ email: form.email.trim(), password: form.password });
      signIn(auth);
      const fallback = auth.userResponse.role === ROLES.ADMIN ? "/admin/customers" : "/dashboard";
      navigate(location.state?.from || fallback, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Login failed. Please check your credentials."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to track your income, expenses and budgets."
      footer={<>New to FinCore? <Link to="/register" className="font-semibold text-emerald-600 hover:underline">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Alert>{error}</Alert>
        <Field label="Email">
          <Input type="email" name="email" value={form.email} onChange={onChange} placeholder="you@example.com" required autoFocus autoComplete="email" />
        </Field>
        <Field label="Password">
          <Input type="password" name="password" value={form.password} onChange={onChange} placeholder="••••••••" required autoComplete="current-password" />
        </Field>
        <Button type="submit" loading={loading} className="w-full">Sign in</Button>
      </form>
    </AuthShell>
  );
};

export default Login;
