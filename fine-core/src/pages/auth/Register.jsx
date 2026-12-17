
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Alert, Button, Field, Input } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { registerUser } from "../../services/authService";
import { getErrorMessage } from "../../utils/errors";
import AuthShell from "./AuthShell";

const Register = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already logged-in users should go to dashboard.
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Create the customer account.
      // Do not call signIn() here.
      await registerUser({
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });

      // Registration successful: redirect to login.
      navigate("/login", {
        replace: true,
        state: { firstTime: true },
      });

    } catch (err) {
      setError(
          getErrorMessage(err, "Registration failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
      <AuthShell
          title="Create your account"
          subtitle="Start tracking your money in under a minute."
          footer={
            <>
              Already registered?{" "}
              <Link
                  to="/login"
                  className="font-semibold text-emerald-600 hover:underline"
              >
                Sign in
              </Link>
            </>
          }
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <Alert>{error}</Alert>

          <Field label="Email">
            <Input
                type="email"
                name="email"
                value={form.email}
                onChange={onChange}
                required
                autoFocus
                autoComplete="email"
            />
          </Field>

          <Field label="Password" hint="At least 6 characters">
            <Input
                type="password"
                name="password"
                value={form.password}
                onChange={onChange}
                required
                autoComplete="new-password"
            />
          </Field>

          <Field label="Confirm password">
            <Input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={onChange}
                required
                autoComplete="new-password"
            />
          </Field>

          <Button
              type="submit"
              loading={loading}
              className="w-full"
          >
            Create account
          </Button>
        </form>
      </AuthShell>
  );
};

export default Register;
