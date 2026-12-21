import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Alert, Button, Field, Input } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { registerUser } from "../../services/authService";
import { getErrorMessage } from "../../utils/errors";
import AuthShell from "./AuthShell";

const Register = () => {
  const { isAuthenticated, signIn } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);

  // Logged-in users leave this page. A brand-new user goes to /profile (customer-service needs a
  // profile before the dashboard works); someone who was already signed in goes to the dashboard.
  if (isAuthenticated) {
    return justRegistered ? (
      <Navigate to="/profile" replace state={{ firstTime: true }} />
    ) : (
      <Navigate to="/dashboard" replace />
    );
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
      // auth-service returns { token, userResponse } on register, exactly like login,
      // so the new user is signed in straight away (no second password prompt).
      const auth = await registerUser({
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });

      setJustRegistered(true);
      signIn(auth); // isAuthenticated flips and the guard above redirects to /profile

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